#!/bin/bash
# Build one version of the one-narrator Ep 1 from its voice set: pick takes -> timeline -> mix -> frames -> mp4
#   audio/narrator/make-version.sh A        (run from studio/; takes in build/voice-sets/A/takes)
#   RESUME=1 audio/narrator/make-version.sh A   keeps the frames already rendered and renders the rest
#   RAW=1 audio/narrator/make-version.sh E      ElevenLabs takes used untouched (see audio/narrator/eleven.py)
#   REUSE=1 ...                                 after swapping a line: re-render only the shots that changed
set -e
V=$1; EP=episodes/ep01_v2_$V.cjs; B=build/ep01_v2_$V
# RAW=1: the voice exactly as generated (eleven.py takes): no tempo change or squeezing, a clean master
RAWARGS=""; if [ "$RAW" = 1 ]; then RAWARGS="--raw --anchor build/voice-sets/$V/anchor.mp3"; export MASTER=clean; fi
# REUSE=1: after a small change (one line swapped), keep the frames of every shot that did not change
KEEP=""; [ "$REUSE" = 1 ] && KEEP="--keep-phase"
python3 audio/narrator/pick.py --takes build/voice-sets/$V/takes --out build/voice-sets/$V $RAWARGS ${FORCE:+--force $FORCE} 2>&1 | grep -v -i warn
node build-audio.cjs $EP $KEEP | head -1
node render-episode.cjs $EP --cues
MIX=${MIX:-1,0.34,0.22,0.3} python3 audio/mix.py $B
[ "$AUDIO_ONLY" = 1 ] && exit 0
if [ "$REUSE" = 1 ] && [ -d $B/frames ] && [ -f $B/frames_timeline.json ]; then
  rm -rf $B/frames_prev; mv $B/frames $B/frames_prev; mv $B/frames_timeline.json $B/timeline_prev.json
  if [ -f $B/frames.json ]; then mv $B/frames.json $B/frames_prev.json; else rm -f $B/frames_prev.json; fi
fi
[ "$RESUME" = 1 ] || rm -rf $B/frames
node render-episode.cjs $EP --no-mux ${RESUME:+--resume} ${REUSE:+--reuse} | grep -v "^\[w"
ffmpeg -y -v error -framerate 24 -i $B/frames/f%05d.jpg -i $B/mix.wav -c:v libx264 -preset slow -crf 29 -tune animation \
  -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest $B/ep01_v2_$V.mp4
ls -la $B/ep01_v2_$V.mp4
