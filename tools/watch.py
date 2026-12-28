"""Optional foreground collector. A reviewer writes READY only after signing QA."""
from pathlib import Path
import sys,subprocess,time,json
root=Path(__file__).resolve().parents[1]
tracker=root/'tools/tracker.py'
def collect():
    subprocess.run([sys.executable,str(tracker),'sync'],check=True,stdout=subprocess.DEVNULL)
    for row in json.loads((root/'queue/in_progress.json').read_text()):
        folder=root/row['folder']
        flag=folder/'READY'
        if not flag.is_file() or flag.read_text().strip()!=row['token']:continue
        result=subprocess.run([sys.executable,str(tracker),'finish','--id',row['id'],'--agent',row['agent'],'--token',row['token']],text=True,capture_output=True)
        if result.returncode:
            print(row['id'],result.stderr,flush=True)
            if flag.exists():flag.replace(folder/'REVIEW_REQUIRED')
        else:
            print(row['id'],'archived',flush=True)
            if flag.exists():flag.replace(folder/'ARCHIVED')
if __name__=='__main__':
    while True:
        collect()
        if '--once' in sys.argv:break
        time.sleep(30)
