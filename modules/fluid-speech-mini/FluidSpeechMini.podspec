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
end
