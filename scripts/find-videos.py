#!/usr/bin/env python3
# Lists YouTube search results (id | title | channel | age | views) for picking blog videos.
#   python3 scripts/find-videos.py "goldin pokemon auction" "pokemon tcg official trailer"
# Then add a ```youtube block and run: node scripts/verify-videos.mjs  (oEmbed check + data/videos.json)
import sys,re,json,urllib.request,urllib.parse
def get(u):
  return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0','Accept-Language':'en-US'}),timeout=20).read().decode()
for q in sys.argv[1:]:
  h=get('https://www.youtube.com/results?search_query='+urllib.parse.quote(q))
  m=re.search(r'var ytInitialData = (\{.*?\});</script>',h)
  d=json.loads(m.group(1))
  out=[]
  def walk(o):
    if isinstance(o,dict):
      if 'videoRenderer' in o:
        v=o['videoRenderer']
        t=''.join(r.get('text','') for r in v.get('title',{}).get('runs',[]))
        ch=''.join(r.get('text','') for r in v.get('ownerText',{}).get('runs',[]))
        pub=v.get('publishedTimeText',{}).get('simpleText','')
        views=v.get('viewCountText',{}).get('simpleText','')
        out.append((v['videoId'],t,ch,pub,views))
      for x in o.values(): walk(x)
    elif isinstance(o,list):
      for x in o: walk(x)
  walk(d)
  print('##',q)
  for r in out[:8]: print(' ',r[0],'|',r[1][:80],'|',r[2],'|',r[3],'|',r[4])
