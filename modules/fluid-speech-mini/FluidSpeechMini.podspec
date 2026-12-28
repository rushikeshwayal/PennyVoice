Pod::Spec.new do |s|
  s.name           = 'FluidSpeechMini'
  s.version        = '1.0.0'
  s.summary        = 'PennyVoice on-device Fluid Speech Mini integration'
  s.description    = 'Local Expo module bridging Fluid Speech Mini through FluidAudio.'
  s.license        = { :type => 'MIT' }
  s.author         = 'PennyVoice'
  s.homepage       = 'https://github.com/rushikeshwayal/PennyVoice'
  s.platforms      = { :ios => '18.0' }
  s.source         = { :git => 'https://github.com/rushikeshwayal/PennyVoice.git', :tag => s.version }
  s.source_files   = 'ios/**/*.{h,m,mm,swift}'
  s.dependency 'ExpoModulesCore'
  s.swift_version = '5.9'

  # Attach FluidAudio to this CocoaPods target, not the host app target.
  # React Native 0.88 provides this helper through react_native_pods.rb.
  spm_dependency(
    s,
    url: 'https://github.com/altic-dev/FluidAudio.git',
    requirement: {
      kind: 'revision',
      revision: '296b04be9cb0f05c62bcb0ad12efe54d98c7bf1f'
    },
    products: ['FluidAudio']
  )
end
