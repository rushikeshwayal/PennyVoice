const { withXcodeProject } = require('@expo/config-plugins');

const FLUID_AUDIO_URL = 'https://github.com/altic-dev/FluidAudio.git';
const FLUID_AUDIO_REVISION = '296b04be9cb0f05c62bcb0ad12efe54d98c7bf1f';

module.exports = function withFluidAudio(config) {
  return withXcodeProject(config, (config) => {
    const project = config.modResults;
    const packageReference = project.addRemoteSwiftPackageReference({
      repositoryURL: FLUID_AUDIO_URL,
      requirement: {
        kind: 'revision',
        revision: FLUID_AUDIO_REVISION,
      },
    });

    project.addProductDependency(packageReference, {
      productName: 'FluidAudio',
    });

    return config;
  });
};
