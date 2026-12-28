const { withXcodeProject } = require('@expo/config-plugins');

const FLUID_AUDIO_URL = 'https://github.com/altic-dev/FluidAudio.git';
const FLUID_AUDIO_REVISION = '296b04be9cb0f05c62bcb0ad12efe54d98c7bf1f';
const PRODUCT_NAME = 'FluidAudio';

function ensureSection(objects, name) {
  if (!objects[name]) {
    objects[name] = {};
  }
  return objects[name];
}

function getSectionEntry(section, uuid) {
  return section[uuid] ?? section[`${uuid}_comment`];
}

module.exports = function withFluidAudio(config) {
  return withXcodeProject(config, (config) => {
    const project = config.modResults;
    const objects = project.hash.project.objects;
    const projectSection = objects.PBXProject;
    const projectUuid = Object.keys(projectSection).find(
      (key) => !key.endsWith('_comment')
    );
    const rootProject = projectSection[projectUuid];
    const nativeTargetSection = objects.PBXNativeTarget || {};
    const nativeTargetEntry = Object.entries(nativeTargetSection).find(
      ([key, entry]) =>
        !key.endsWith('_comment') &&
        entry?.isa === 'PBXNativeTarget' &&
        entry?.productType === 'com.apple.product-type.application'
    );

    if (!rootProject || !nativeTargetEntry) {
      throw new Error('FluidAudio: could not locate the Xcode project or app target.');
    }

    const packageReferences = ensureSection(objects, 'XCRemoteSwiftPackageReference');
    let packageUuid = Object.keys(packageReferences).find((key) => {
      if (key.endsWith('_comment')) return false;
      const entry = packageReferences[key];
      return entry.repositoryURL === FLUID_AUDIO_URL;
    });

    if (!packageUuid) {
      packageUuid = project.generateUuid();
      packageReferences[packageUuid] = {
        isa: 'XCRemoteSwiftPackageReference',
        repositoryURL: FLUID_AUDIO_URL,
        requirement: {
          kind: 'revision',
          revision: FLUID_AUDIO_REVISION,
        },
      };
      rootProject.packageReferences = rootProject.packageReferences || [];
      rootProject.packageReferences.push(packageUuid);
    } else {
      rootProject.packageReferences = rootProject.packageReferences || [];
      if (!rootProject.packageReferences.includes(packageUuid)) {
        rootProject.packageReferences.push(packageUuid);
      }
      const existing = packageReferences[packageUuid];
      existing.requirement = {
        kind: 'revision',
        revision: FLUID_AUDIO_REVISION,
      };
    }

    const productDependencies = ensureSection(objects, 'XCSwiftPackageProductDependency');
    let productUuid = Object.keys(productDependencies).find((key) => {
      if (key.endsWith('_comment')) return false;
      const entry = productDependencies[key];
      return entry.productName === PRODUCT_NAME && entry.package === packageUuid;
    });

    if (!productUuid) {
      productUuid = project.generateUuid();
      productDependencies[productUuid] = {
        isa: 'XCSwiftPackageProductDependency',
        package: packageUuid,
        productName: PRODUCT_NAME,
      };
    }

    const [nativeTargetUuid, nativeTarget] = nativeTargetEntry;
    nativeTarget.packageProductDependencies = nativeTarget.packageProductDependencies || [];
    if (!nativeTarget.packageProductDependencies.includes(productUuid)) {
      nativeTarget.packageProductDependencies.push(productUuid);
    }

    const frameworksPhase = (nativeTarget.buildPhases || [])
      .map((phase) => getSectionEntry(objects.PBXFrameworksBuildPhase, phase.value))
      .find((phase) => phase?.isa === 'PBXFrameworksBuildPhase');

    if (!frameworksPhase) {
      throw new Error('FluidAudio: could not locate the app Frameworks build phase.');
    }

    const buildFiles = ensureSection(objects, 'PBXBuildFile');
    const alreadyLinked = Object.keys(buildFiles).some((key) => {
      if (key.endsWith('_comment')) return false;
      return buildFiles[key].productRef === productUuid;
    });

    if (!alreadyLinked) {
      const buildFileUuid = project.generateUuid();
      buildFiles[buildFileUuid] = {
        isa: 'PBXBuildFile',
        productRef: productUuid,
      };
      frameworksPhase.files = frameworksPhase.files || [];
      frameworksPhase.files.push({
        value: buildFileUuid,
        comment: `${PRODUCT_NAME} in Frameworks`,
      });
    }

    return config;
  });
};
