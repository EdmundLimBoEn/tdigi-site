export const repo = 'https://github.com/EdmundLimBoEn/tdigi'
export const docs = repo + '/blob/v0.1.0-field.2/docs/'

export const tour = [
  {
    name: 'Call history',
    x: 74,
    y: 74.6,
    focus: [87, 84],
    text: 'Select a message to see when you heard that station earlier in the session. Choose an earlier entry to return to its decode.',
  },
  {
    name: 'Callsign inspector',
    x: 94,
    y: 64,
    focus: [97, 70],
    text: 'The selected signal sits beside the feed. Read its frequency, grid, distance and bearing from your station. A tilde marks an estimate.',
  },
  {
    name: 'Band row',
    x: 24,
    y: 9,
    focus: [21, 0],
    text: 'Use the band row to switch between working frequencies. Here the receiver is on 20 metres, with FT8 at 14.074 MHz.',
  },
  {
    name: 'Record',
    x: 71,
    y: 3.2,
    focus: [74, 0],
    text: 'During receive, Record saves decodes and audio in Downloads/TDIGI Sessions. Enable raw IQ for the next recording in General settings.',
  },
  {
    name: 'Pane toggles',
    x: 85,
    y: 55.5,
    focus: [80, 68],
    text: 'Open Panes to show or hide individual modes. The decoders keep running when you hide a tab.',
  },
]
export const modes = [
  ['FT8', 'Watch 15-second slots fill the decode list. The replay above uses a 20 metre test recording.'],
  ['FT4', 'FT4 uses 7.5-second slots. Run it alongside FT8 on a separate dial within the same IQ span.'],
  ['CW', 'Decode Morse code on its own slice. Listen in CW and adjust the filter width as you tune.'],
  ['JS8Call', 'Install the separate JS8Call 2.2 WAV decoder and receive text adapter to read JS8 messages.'],
  ['RTTY', 'Read US Baudot at 45.45 baud with a 170 Hz shift on a tuned audio channel.'],
  ['PSK31', 'Decode BPSK31 using an independently tuned 1500 Hz audio channel.'],
  ['Olivia', 'Choose Olivia 8/500 or 16/500 on a tuned 1500 Hz audio channel.'],
]
const hardware = 'Physical radio tests pending.'
const cat = 'USB audio and CAT'
const presets = 'RADIOS.md#native-cat-and-audio-presets'
const sdr = 'SDR'
const network = 'Network'
export const radios = [
  [
    'RTL-SDR',
    sdr,
    'Start rtl_tcp on the computer with the dongle, then enter its host and port in TDIGI. For a direct USB connection, choose SoapySDR and install the RTL module.',
    'The Linux AppImage omits SoapySDR.',
    'M1.md',
  ],
  [
    'SoapySDR',
    sdr,
    'Install the hardware module for your SDR. Select SoapySDR as the receiver, choose the device and set the sample rate.',
    'Available on Debian, Arch, macOS and Windows. The AppImage omits SoapySDR.',
    'RADIOS.md',
  ],
  [
    'KiwiSDR',
    network,
    'Select KiwiSDR and paste the receiver URL or hostname. Bare addresses use port 8073. Choose a band within its available IQ span.',
    'Use HTTPS or WSS for a receiver with a password.',
    'WEBSDR.md',
  ],
  [
    'Web-888',
    network,
    'Choose the KiwiSDR input and enter the Web-888 receiver URL. Use HTTPS for a password-protected receiver.',
    hardware,
    'WEBSDR.md',
  ],
  [
    'OpenHPSDR · Hermes-Lite 2 / ANAN',
    network,
    'Close other clients and enter the LAN address in OpenHPSDR settings. Choose Protocol 1 for Hermes-Lite 2 or match the running ANAN firmware.',
    'Experimental. Tested on loopback only.',
    'OPENHPSDR.md',
  ],
  [
    'TCI · ExpertSDR / Thetis',
    network,
    'Enable the TCI server. Choose TCI in Settings, enter the local IP and port, then select the receiver and IQ or audio stream.',
    'Tested with a local mock only. Use a trusted LAN.',
    'RADIOS.md#tci-websocket',
  ],
  [
    'FlexRadio SmartSDR',
    network,
    'Assign DAX IQ channel 1 to an existing panadapter. In SmartSDR settings in TDIGI, enter the radio address, channel, sample rate and centre frequency.',
    'Experimental. Tested on loopback only.',
    'RADIOS.md#flexradio-smartsdr',
  ],
  [
    'Icom IC-7760',
    'USB audio, CAT or Main I/Q',
    'Use the controller’s USB B port for CI-V and audio. For Main I/Q, connect the RF deck’s USB 3 port instead.',
    hardware,
    'radios/IC-7760-CHECKLIST.md',
  ],
  [
    'Xiegu G90',
    cat,
    'Connect ACC and the display head’s CI-V port through a DE-19. Select the G90 preset and check the CAT port and mono audio input.',
    'Untested on hardware. Requires U-D support. No G90 IQ input.',
    'radios/Xiegu-G90.md',
  ],
  ...[
    'Icom IC-705',
    'Icom IC-7300',
    'Icom IC-7610',
    'Icom IC-9700',
    'Icom IC-905',
    'Yaesu FTDX10',
    'Yaesu FTDX101D / MP',
    'Yaesu FT-710',
    'Kenwood TS-890S',
    'Kenwood TS-990S',
    'Elecraft K4',
  ].map((model) => [
    model,
    cat,
    'Connect USB audio and the virtual serial port. Under Receiver, choose USB audio / stereo IQ, select the radio preset and match the audio input, CAT port and baud rate.',
    hardware,
    presets,
  ]),
  [
    'Elecraft KX3',
    cat,
    'Connect ACC1 for CAT and PHONES for audio. For IQ, use the RX I/Q jack and a stereo line input at 48 kHz.',
    hardware,
    presets,
  ],
  [
    'USB audio / stereo IQ',
    'Audio',
    'Select a sound card in Receiver settings. Choose mono for receiver audio or a matched stereo pair for IQ. Use a CAT preset or rigctld to follow the dial.',
    'Close other CAT clients first.',
    'RIGCTLD.md#usb-audio-and-stereo-iq',
  ],
  [
    'Recorded IQ',
    'File',
    'Choose File replay and supply the IQ format, sample rate, centre frequency and UTC start time. Tune within the recorded span.',
    'No radio required.',
    'M1.md#reproduce-the-recording-and-replay',
  ],
]
