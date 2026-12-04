#!/usr/bin/env python3
"""Reproducible photo-led Satoshi Finds Reel. No generated product details.
Requires Python 3 + FFmpeg. Only the observed, attributed source URL is downloaded.
"""
from pathlib import Path
import hashlib
import json
import math
import shutil
import struct
import subprocess
import urllib.request
import wave

ROOT = Path(__file__).resolve().parent
SOURCE_URL = 'https://www.satoshifinds.org/images/blog/english-1st-edition-base-set/base-set-pack-artworks-gage-skidmore.jpg'
PHOTO_SOURCE = 'https://www.flickr.com/photos/gageskidmore/55285351709/'
SOURCE_SHA256 = 'de3740de2e446a894c6a1f4130ef4dfeab6c0af2b8c924ea5c3f5d6f7898bd74'
PHOTO = ROOT / 'base-set-pack-photo.jpg'
DURATION = 20
FPS = 30
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
OUT = ROOT / 'satoshifinds-base-set-reel.mp4'
ROOT.mkdir(parents=True, exist_ok=True)
if not PHOTO.exists():
    with urllib.request.urlopen(SOURCE_URL) as response:
        PHOTO.write_bytes(response.read())
assert hashlib.sha256(PHOTO.read_bytes()).hexdigest() == SOURCE_SHA256, 'Source photo changed; review before rendering.'

# An original low-volume ambient bed: no samples or borrowed melody.
# Four sustained, softly voiced chords at five-second intervals, with a quiet pulse.
SR = 44100
chords = [
    (146.8324, 220.0, 261.6256, 329.6276),
    (116.5409, 174.6141, 220.0, 261.6256),
    (130.8128, 195.9977, 261.6256, 293.6648),
    (110.0, 164.8138, 220.0, 261.6256),
]
with wave.open(str(ROOT / 'original-ambient.wav'), 'wb') as wav:
    wav.setnchannels(2)
    wav.setsampwidth(2)
    wav.setframerate(SR)
    frames = bytearray()
    for i in range(SR * DURATION):
        t = i / SR
        section = min(3, int(t / 5))
        local = t - section * 5
        # Smooth envelopes remove clicks at every chord boundary and at the finish.
        envelope = min(1.0, local / 0.7, (5.0 - local) / 0.9)
        envelope = max(0.0, envelope) ** 1.4
        global_env = min(1.0, t / 0.6, (DURATION - t) / 1.2)
        pad = sum(math.sin(2 * math.pi * f * t) + 0.14 * math.sin(2 * math.pi * f * 2 * t) for f in chords[section]) / 4.56
        pulse = 0.035 * math.sin(2 * math.pi * 55 * t) * math.exp(-12 * (t % 1.25))
        val = max(-1.0, min(1.0, (0.095 * pad * envelope + pulse) * max(0.0, global_env)))
        sample = int(val * 32767)
        frames.extend(struct.pack('<hh', sample, sample))
    wav.writeframes(frames)

text_dir = ROOT / 'reel-text'
text_dir.mkdir(exist_ok=True)
filters = [
    f'color=c=0x071321:s=1080x1920:r={FPS}:d={DURATION}[bg]',
    "[0:v]crop=1080:1000:x='260-240*sin(2*PI*t/20)':y=60,scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p,setsar=1[picture]",
    '[bg][picture]overlay=0:450:shortest=1[framed]',
]
text_filters = []

def label(name, text, x, y, size, color='0xF6F2E8', bold=False, start=None, end=None):
    path = text_dir / f'{name}.txt'
    path.write_text(text, encoding='utf-8')
    f = f"drawtext=fontfile='{BOLD if bold else FONT}':textfile='{path}':x={x}:y={y}:fontsize={size}:fontcolor={color}:fix_bounds=1"
    if start is not None:
        # Restrict opacity to the scene; 0.2s fades make text changes intentional.
        f += f":enable='gte(t,{start})*lt(t,{end})':alpha='min(1,min(max(0,(t-{start})/0.2),max(0,({end}-t)/0.2)))'"
    text_filters.append(f)

label('brand', 'SATOSHI FINDS', 76, 142, 30, '0xA9D9E8', True)
scenes = [
    (0, 4, 'Which pack', 'would you pick?', 'Charizard. Blastoise. Venusaur.'),
    (4, 8, 'Three artworks.', 'One Base Set.', 'The same 11-card booster format.'),
    (8, 12, 'The wrapper', "isn’t the answer.", 'It does not predict the cards inside.'),
    (12, 16, 'Start with', 'the real details.', 'Compare wrappers. Explore the cards.'),
    (16, 20, 'The whole', 'Base Set story.', 'SatoshiFinds.org'),
]
for i, (start, end, line1, line2, footer) in enumerate(scenes):
    label(f'scene-{i}-headline-1', line1, 72, 235, 87, bold=True, start=start, end=end)
    label(f'scene-{i}-headline-2', line2, 72, 337, 87, bold=True, start=start, end=end)
    label(f'scene-{i}-footer', footer, 72, 1506, 46 if i == 4 else 38, '0xF6F2E8', i == 4, start, end)
    if i == 4:
        label('cta', 'Base Set guide · Link in bio', 72, 1574, 35, '0xA9D9E8', False, start, end)
    else:
        label(f'chapter-{i}', 'THE CARDS. THE PACKS. THE HISTORY.', 72, 1574, 25, '0xA9D9E8', False, start, end)

label('scope', 'Unlimited wrappers shown', 72, 1672, 27, '0xD0DCE4')
label('credit', 'Photo: Gage Skidmore · CC BY-SA 4.0', 72, 1720, 24, '0xB5C7D5')
label('changes', 'Cropped and panned. Original sound by Satoshi Finds.', 72, 1758, 20, '0xB5C7D5')
label('source', 'flickr.com/photos/gageskidmore/55285351709', 72, 1793, 20, '0xB5C7D5')
label('license', 'creativecommons.org/licenses/by-sa/4.0', 72, 1828, 20, '0xB5C7D5')
filters.append('[framed]' + ','.join(text_filters) + ',format=yuv420p[v]')
(ROOT / 'reel-filter.txt').write_text(';\n'.join(filters), encoding='utf-8')
subprocess.run([
    'ffmpeg', '-hide_banner', '-loglevel', 'warning', '-y',
    '-loop', '1', '-framerate', str(FPS), '-i', str(PHOTO),
    '-i', str(ROOT / 'original-ambient.wav'),
    '-filter_complex_script', str(ROOT / 'reel-filter.txt'),
    '-map', '[v]', '-map', '1:a:0', '-t', str(DURATION),
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '22',
    '-profile:v', 'high', '-level', '4.1', '-pix_fmt', 'yuv420p',
    '-color_range', 'tv', '-colorspace', 'bt709', '-color_trc', 'bt709', '-color_primaries', 'bt709',
    '-c:a', 'aac', '-b:a', '128k', '-ar', '44100',
    '-movflags', '+faststart', '-metadata', 'title=Satoshi Finds: Which Base Set pack would you pick?',
    '-metadata', 'comment=Photo: Gage Skidmore, CC BY-SA 4.0. Source: https://www.flickr.com/photos/gageskidmore/55285351709/. Cropped and panned; Unlimited wrappers shown. Video and original audio: Satoshi Finds, CC BY-SA 4.0.',
    str(OUT)
], check=True)
subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-ss','1.8','-i',str(OUT),'-frames:v','1','-q:v','2',str(ROOT / 'satoshifinds-base-set-reel-cover.jpg')], check=True)
rights = {
    'title': 'Which Base Set pack would you pick?',
    'video': OUT.name,
    'cover': 'satoshifinds-base-set-reel-cover.jpg',
    'durationSeconds': DURATION,
    'width': 1080, 'height': 1920, 'fps': FPS,
    'photograph': {'author':'Gage Skidmore','sourceUrl':PHOTO_SOURCE,'license':'CC BY-SA 4.0','licenseUrl':'https://creativecommons.org/licenses/by-sa/4.0/','sourceFile':PHOTO.name,'sha256':SOURCE_SHA256,'scope':'Actual Unlimited top-banner Base Set wrappers in a dealer display; not first-edition specimens.'},
    'adaptation': {'creator':'Satoshi Finds','license':'CC BY-SA 4.0','licenseUrl':'https://creativecommons.org/licenses/by-sa/4.0/','changes':'Photograph cropped and panned in a vertical video; original headings, labels and sound added. No pack artwork, seals, stamps or card contents are generated or retouched. Cover is a direct frame extraction.','audio':'Original synthesized low-volume ambient chords; no external recordings or samples.'},
    'underlyingRights':'Pokémon packaging artwork and trademarks remain with their respective owners. The photograph license does not imply brand endorsement.',
    'captionCredit':'Photo: Gage Skidmore, CC BY-SA 4.0 — https://www.flickr.com/photos/gageskidmore/55285351709/. Cropped and panned. Unlimited wrappers shown. Video and original sound: Satoshi Finds, CC BY-SA 4.0 — https://creativecommons.org/licenses/by-sa/4.0/.',
    'claimsSource':'https://www.satoshifinds.org/blog/english-1st-edition-base-set',
    'videoSha256': hashlib.sha256(OUT.read_bytes()).hexdigest(),
    'videoBytes': OUT.stat().st_size,
}
(ROOT / 'base-set-reel-rights.json').write_text(json.dumps(rights, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(json.dumps({'video':str(OUT),'bytes':OUT.stat().st_size,'cover':str(ROOT / 'satoshifinds-base-set-reel-cover.jpg')}, indent=2))
