# TDIGI site copy

Draft text for Edmund to rewrite. Shared strings are listed once. Text inside desktop captures belongs to the app.

## Page and share metadata

- TDIGI by KØEDL · Digital modes for amateur radio
- Decode FT8, FT4, CW, JS8Call, RTTY, PSK31 and Olivia from a radio, SDR or recorded IQ. Free and open source for macOS, Linux and Windows.
- TDIGI
- Explore the waterfall and decode seven digital modes from your radio, SDR or recorded IQ. Free and open source.
- TDIGI in liquid chrome beside the words Digital modes for amateur radio.

## Headings, labels, controls and body copy

- TDIGI
- Waterfall
- Tour
- Radios
- Get TDIGI
- Digital modes for amateur radio
- Try the waterfall
- A free, open-source decoder for licensed radio amateurs.
- Receive from an SDR, a radio or a recorded IQ file. Transmit is off by default.
- GitHub
- At the receiver
- Select a point to look closer at the desktop app.
- 1
- Call history
- 2
- Callsign inspector
- 3
- Band row
- 4
- Record
- 5
- Pane toggles
- Start receive
- Full view
- Pro Mac layout
- 20 m · Test replay
- One minute on 20 metres
- Drag through the recording or point to a signal to read it. Select a decode to pause on its trace.
- Synthetic IQ from TDIGI’s tests. FT8 decodes arrive in 15-second slots.
- 14.074
- MHz
- FT8 · Test replay
- 0
- 500
- 1000
- 1500
- 2000
- 2500
- 3000 Hz
- 00:22
- 01:00
- 1×
- UTC
- Hz
- dB
- Message
- Seven modes, one input
- Feed several decoders from one wideband receiver. Turn on Listen and tune the scope without moving their dials.
- FT8
- FT4
- CW
- JS8Call
- RTTY
- PSK31
- Olivia
- Watch 15-second slots fill the decode list. The replay above uses a 20 metre test recording.
- JS8Call requires a separately installed decoder.
- What do you have?
- Find a radio, network receiver or IQ recording and see how to connect it.
- Pre-release · v0.1.0-field.2
- Check the release notes for installation instructions and known issues.
- macOS
- Apple Silicon
- Disk image
- App ZIP
- Windows
- x64
- Installer
- Portable ZIP
- Linux
- x86_64
- AppImage
- SHA256SUMS
- All downloads
- Open source
- TDIGI is free software under the GPL-3.0-or-later licence.
- Source on GitHub
- Radio notes
- Issues
- TDIGI by Edmund Lim,
- KØEDL
- GPL-3.0-or-later
- Back to top ↑
- Page not found · TDIGI
- Page not found
- We couldn’t find that page.
- Back to TDIGI
- 2×
- 4×
- Detected
- Connection guide ↗
- No match. Try a brand, USB audio or recorded IQ.
- Pre-release · {tag}
- Release · {tag}
- Couldn’t load the replay. Reload to try again.

## Accessible names, hints and image descriptions

- Main
- Liquid chrome TDIGI and KØEDL
- TDIGI with a waterfall, a decode list and call history
- 1 Call history
- 2 Callsign inspector
- 3 Band row
- 4 Record
- 5 Pane toggles
- FT8 signal waterfall, 0 to 3000 Hz
- Play replay
- Replay position
- Playback speed
- Decoded messages
- Search radios and SDRs
- Download macOS Disk image
- Download macOS App ZIP
- Download Windows Installer
- Download Windows Portable ZIP
- Download Linux AppImage
- Pause replay

## Tour

- Call history — Select a message to see when you heard that station earlier in the session. Choose an earlier entry to return to its decode.
- Callsign inspector — The selected signal sits beside the feed. Read its frequency, grid, distance and bearing from your station. A tilde marks an estimate.
- Band row — Use the band row to switch between working frequencies. Here the receiver is on 20 metres, with FT8 at 14.074 MHz.
- Record — During receive, Record saves decodes and audio in Downloads/TDIGI Sessions. Enable raw IQ for the next recording in General settings.
- Pane toggles — Open Panes to show or hide individual modes. The decoders keep running when you hide a tab.

## Modes

- FT8 — Watch 15-second slots fill the decode list. The replay above uses a 20 metre test recording.
- FT4 — FT4 uses 7.5-second slots. Run it alongside FT8 on a separate dial within the same IQ span.
- CW — Decode Morse code on its own slice. Listen in CW and adjust the filter width as you tune.
- JS8Call — Install the separate JS8Call 2.2 WAV decoder and receive text adapter to read JS8 messages.
- RTTY — Read US Baudot at 45.45 baud with a 170 Hz shift on a tuned audio channel.
- PSK31 — Decode BPSK31 using an independently tuned 1500 Hz audio channel.
- Olivia — Choose Olivia 8/500 or 16/500 on a tuned 1500 Hz audio channel.

## Receiver picker

- RTL-SDR — SDR — Start rtl_tcp on the computer with the dongle, then enter its host and port in TDIGI. For a direct USB connection, choose SoapySDR and install the RTL module. — The Linux AppImage omits SoapySDR.
- SoapySDR — SDR — Install the hardware module for your SDR. Select SoapySDR as the receiver, choose the device and set the sample rate. — Available on Debian, Arch, macOS and Windows. The AppImage omits SoapySDR.
- KiwiSDR — Network — Select KiwiSDR and paste the receiver URL or hostname. Bare addresses use port 8073. Choose a band within its available IQ span. — Use HTTPS or WSS for a receiver with a password.
- Web-888 — Network — Choose the KiwiSDR input and enter the Web-888 receiver URL. Use HTTPS for a password-protected receiver. — Physical radio tests pending.
- OpenHPSDR · Hermes-Lite 2 / ANAN — Network — Close other clients and enter the LAN address in OpenHPSDR settings. Choose Protocol 1 for Hermes-Lite 2 or match the running ANAN firmware. — Experimental. Tested on loopback only.
- TCI · ExpertSDR / Thetis — Network — Enable the TCI server. Choose TCI in Settings, enter the local IP and port, then select the receiver and IQ or audio stream. — Tested with a local mock only. Use a trusted LAN.
- FlexRadio SmartSDR — Network — Assign DAX IQ channel 1 to an existing panadapter. In SmartSDR settings in TDIGI, enter the radio address, channel, sample rate and centre frequency. — Experimental. Tested on loopback only.
- Icom IC-7760 — USB audio, CAT or Main I/Q — Use the controller’s USB B port for CI-V and audio. For Main I/Q, connect the RF deck’s USB 3 port instead. — Physical radio tests pending.
- Xiegu G90 — USB audio and CAT — Connect ACC and the display head’s CI-V port through a DE-19. Select the G90 preset and check the CAT port and mono audio input. — Untested on hardware. Requires U-D support. No G90 IQ input.
- Icom IC-705 — USB audio and CAT — Connect USB audio and the virtual serial port. Under Receiver, choose USB audio / stereo IQ, select the radio preset and match the audio input, CAT port and baud rate. — Physical radio tests pending.
- Icom IC-7300 — USB audio and CAT — Connect USB audio and the virtual serial port. Under Receiver, choose USB audio / stereo IQ, select the radio preset and match the audio input, CAT port and baud rate. — Physical radio tests pending.
- Icom IC-7610 — USB audio and CAT — Connect USB audio and the virtual serial port. Under Receiver, choose USB audio / stereo IQ, select the radio preset and match the audio input, CAT port and baud rate. — Physical radio tests pending.
- Icom IC-9700 — USB audio and CAT — Connect USB audio and the virtual serial port. Under Receiver, choose USB audio / stereo IQ, select the radio preset and match the audio input, CAT port and baud rate. — Physical radio tests pending.
- Icom IC-905 — USB audio and CAT — Connect USB audio and the virtual serial port. Under Receiver, choose USB audio / stereo IQ, select the radio preset and match the audio input, CAT port and baud rate. — Physical radio tests pending.
- Yaesu FTDX10 — USB audio and CAT — Connect USB audio and the virtual serial port. Under Receiver, choose USB audio / stereo IQ, select the radio preset and match the audio input, CAT port and baud rate. — Physical radio tests pending.
- Yaesu FTDX101D / MP — USB audio and CAT — Connect USB audio and the virtual serial port. Under Receiver, choose USB audio / stereo IQ, select the radio preset and match the audio input, CAT port and baud rate. — Physical radio tests pending.
- Yaesu FT-710 — USB audio and CAT — Connect USB audio and the virtual serial port. Under Receiver, choose USB audio / stereo IQ, select the radio preset and match the audio input, CAT port and baud rate. — Physical radio tests pending.
- Kenwood TS-890S — USB audio and CAT — Connect USB audio and the virtual serial port. Under Receiver, choose USB audio / stereo IQ, select the radio preset and match the audio input, CAT port and baud rate. — Physical radio tests pending.
- Kenwood TS-990S — USB audio and CAT — Connect USB audio and the virtual serial port. Under Receiver, choose USB audio / stereo IQ, select the radio preset and match the audio input, CAT port and baud rate. — Physical radio tests pending.
- Elecraft K4 — USB audio and CAT — Connect USB audio and the virtual serial port. Under Receiver, choose USB audio / stereo IQ, select the radio preset and match the audio input, CAT port and baud rate. — Physical radio tests pending.
- Elecraft KX3 — USB audio and CAT — Connect ACC1 for CAT and PHONES for audio. For IQ, use the RX I/Q jack and a stereo line input at 48 kHz. — Physical radio tests pending.
- USB audio / stereo IQ — Audio — Select a sound card in Receiver settings. Choose mono for receiver audio or a matched stereo pair for IQ. Use a CAT preset or rigctld to follow the dial. — Close other CAT clients first.
- Recorded IQ — File — Choose File replay and supply the IQ format, sample rate, centre frequency and UTC start time. Tune within the recorded span. — No radio required.

## Replay data

Elapsed time uses mm:ss. UTC uses hh:mm:ss. Signal labels use “{offset} Hz · {message}”. The 58 FT8 rows below come from the synthetic Call history replay.

| UTC | Hz | dB | Message |
|---|---:|---:|---|
| 12:00:00 | 255 | -3 | CQ DX K1ABC FN42 |
| 12:00:00 | 543 | +3 | CQ P44W FK52 |
| 12:00:00 | 687 | -7 | K0EDL W9XYZ -07 |
| 12:00:00 | 787 | +3 | CQ VU2TS MK82 |
| 12:00:00 | 1075 | -5 | CQ LU5FF FF57 |
| 12:00:00 | 1219 | +7 | K1ABC F6HKA R-14 |
| 12:00:00 | 1319 | -2 | CQ N7QT CN87 |
| 12:00:00 | 1607 | -1 | CQ ZS6BKW KG33 |
| 12:00:00 | 1751 | -6 | CQ G0NFT IO91 |
| 12:00:00 | 1851 | -9 | K0EDL VE7CC R-03 |
| 12:00:00 | 2139 | -10 | CQ DX KH6YY BL01 |
| 12:00:00 | 2283 | -2 | CQ 9V1YC OJ11 |
| 12:00:00 | 2383 | -11 | DL1ABC ON4KST -08 |
| 12:00:00 | 2671 | +1 | W9XYZ K0EDL R-06 |
| 12:00:00 | 2815 | -5 | CQ K4XR EM64 |
| 12:00:00 | 2915 | -4 | CQ JA7GSO QM07 |
| 12:00:15 | 399 | -10 | CQ JA1DXY PM95 |
| 12:00:15 | 543 | +3 | CQ P44W FK52 |
| 12:00:15 | 931 | -9 | W1AW K3LR 73 |
| 12:00:15 | 1219 | +1 | K1ABC F6HKA R-14 |
| 12:00:15 | 1607 | -15 | CQ ZS6BKW KG33 |
| 12:00:15 | 1751 | +4 | CQ G0NFT IO91 |
| 12:00:15 | 1995 | -15 | CQ S56A JN76 |
| 12:00:15 | 2139 | -12 | CQ DX KH6YY BL01 |
| 12:00:15 | 2527 | +2 | CQ EA8TR IL18 |
| 12:00:15 | 2815 | -8 | CQ K4XR EM64 |
| 12:00:30 | 255 | -15 | CQ DX K1ABC FN42 |
| 12:00:30 | 399 | -15 | CQ JA1DXY PM95 |
| 12:00:30 | 543 | -7 | CQ P44W FK52 |
| 12:00:30 | 787 | -1 | CQ VU2TS MK82 |
| 12:00:30 | 931 | +3 | W1AW K3LR 73 |
| 12:00:30 | 1075 | 0 | CQ LU5FF FF57 |
| 12:00:30 | 1319 | -1 | CQ N7QT CN87 |
| 12:00:30 | 1463 | +5 | BA4RF VK3XDX -11 |
| 12:00:30 | 1607 | +1 | CQ ZS6BKW KG33 |
| 12:00:30 | 1851 | -15 | K0EDL VE7CC R-03 |
| 12:00:30 | 1995 | -13 | CQ S56A JN76 |
| 12:00:30 | 2139 | -12 | CQ DX KH6YY BL01 |
| 12:00:30 | 2383 | +1 | DL1ABC ON4KST -08 |
| 12:00:30 | 2527 | +1 | CQ EA8TR IL18 |
| 12:00:30 | 2671 | -2 | W9XYZ K0EDL R-06 |
| 12:00:30 | 2915 | +11 | CQ JA7GSO QM07 |
| 12:00:45 | 255 | -16 | CQ DX K1ABC FN42 |
| 12:00:45 | 399 | -3 | CQ JA1DXY PM95 |
| 12:00:45 | 687 | +8 | K0EDL W9XYZ -07 |
| 12:00:45 | 787 | +7 | CQ VU2TS MK82 |
| 12:00:45 | 931 | +4 | W1AW K3LR 73 |
| 12:00:45 | 1219 | -9 | K1ABC F6HKA R-14 |
| 12:00:45 | 1319 | -3 | CQ N7QT CN87 |
| 12:00:45 | 1463 | -13 | BA4RF VK3XDX -11 |
| 12:00:45 | 1751 | -7 | CQ G0NFT IO91 |
| 12:00:45 | 1851 | -8 | K0EDL VE7CC R-03 |
| 12:00:45 | 1995 | -18 | CQ S56A JN76 |
| 12:00:45 | 2283 | +3 | CQ 9V1YC OJ11 |
| 12:00:45 | 2383 | -5 | DL1ABC ON4KST -08 |
| 12:00:45 | 2527 | -1 | CQ EA8TR IL18 |
| 12:00:45 | 2815 | +2 | CQ K4XR EM64 |
| 12:00:45 | 2915 | +7 | CQ JA7GSO QM07 |
