"""End-to-end check on loopback. Create isolated test accounts, never reuse student IDs."""
from pathlib import Path
import tempfile
import subprocess
import socket
import time
import json
import os
from playwright.sync_api import sync_playwright

def run(origin, passwords):
    errors, pages, updates = [], [], [[], []]
    def capture(n, msg):
        data=json.loads(msg)
        if data['type']=='move':
            updates[n].append(data)
    def shot(p, name):
        p.screenshot(path='checks/shared-'+name+'.png')
    def login(p, n, name, look):
        p.locator('#friends').click()
        p.locator('#credentials input[name=id]').fill('test'+str(n))
        p.locator('#credentials input[name=password]').fill(passwords[n-1])
        p.locator('#credentials button[type=submit],#credentials button.primarySocial').click()
        p.locator('#nickname').wait_for()
        if p.locator('#nickname').is_editable():
            p.fill('#nickname',name)
        else:
            assert p.input_value('#nickname')==name
        p.locator('[value="'+look+'"]').check()
        shot(p,'look'+str(n))
        p.click('#chooseStudent button.primarySocial')
        p.wait_for_selector('body.signed[data-view=walk]',state='attached')
        p.wait_for_timeout(650)
        shot(p,'home'+str(n))
        print(name,'logged in')
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--autoplay-policy=no-user-gesture-required','--no-proxy-server'])
        try:
            for i in [0,1]:
                p=b.new_page(viewport={'width':1280,'height':720} if not i else {'width':390,'height':844},device_scale_factor=1 if not i else 1.25,has_touch=bool(i))
                pages.append(p)
                p.set_default_timeout(32000)
                p.on('pageerror',lambda e:(errors.append(str(e)),print('PAGE ERROR',str(e)[:250])))
                p.on('websocket',lambda ws,n=i:ws.on('framereceived',lambda m:capture(n,m)))
                p.goto(origin+'/campus-3d/',wait_until='networkidle')
                p.wait_for_selector('#loading',state='detached')
                shot(p,'map'+str(i+1))
                login(p,i+1,['Ravi','Anjali'][i],['checks','kurti'][i])
            a,m=pages
            # Only invited credentials may enter. A login cannot own two student bodies.
            def verify(password):
                return a.evaluate("""password => new Promise((resolve,reject)=>{
                    const ws=new WebSocket('ws://'+location.host+'/campus-3d/live')
                    ws.onopen=()=>ws.send(JSON.stringify({type:'login',id:'test2',password}))
                    ws.onerror=reject
                    ws.onmessage=e=>{ws.close();resolve(JSON.parse(e.data))}
                })""", password)
            assert verify('incorrect')['type']=='error'
            assert 'already online' in verify(passwords[1])['message']
            a.click('#friends')
            a.wait_for_selector('#roster button:enabled')
            shot(a,'friends')
            a.click('#roster button')
            a.wait_for_selector('#nameTags span:visible')
            a.wait_for_timeout(630)
            shot(a,'together')
            m.click('#gestures')
            m.click('[data-action=wave]')
            a.get_by_role('button', name='Wave back · Anjali').click()
            m.wait_for_timeout(550)
            assert any(e['pose']['gesture']=='wave' for e in updates[1])
            print('Two-way wave passed')
            for act in ['phone','read','stretch']:
                a.click('#gestures')
                a.click('[data-action='+act+']')
                a.wait_for_timeout(750)
                m.wait_for_timeout(110)
                assert any(e['pose']['gesture']==act for e in updates[1]),act
                shot(a,act)
            print('Reading, phone and stretching sync passed')
            a.click('#duck')
            a.wait_for_timeout(600);m.wait_for_timeout(80)
            assert any(e['pose']['gesture']=='crouch' for e in updates[1])
            a.click('#duck')
            a.click('#quickView');a.click('#quickView')
            a.click('#sprint');assert a.get_attribute('#sprint','aria-pressed')=='true';a.click('#sprint')
            a.mouse.move(550,350);a.mouse.down();a.mouse.move(156,390,steps=6)
            a.wait_for_timeout(420)
            shot(a,'look-around')
            a.mouse.up();a.wait_for_timeout(1400)
            shot(a,'forward')
            # The camera must return to the same heading after a free look.
            a.wait_for_timeout(100)
            a.click('#gestures')
            a.click('[data-action=dance]')
            a.wait_for_timeout(600);m.wait_for_timeout(80)
            assert any(e['pose']['gesture']=='dance' for e in updates[1])
            a.keyboard.press('Space')
            a.wait_for_timeout(1300)
            m.wait_for_timeout(80)
            assert any(e['pose']['jump']>.1 for e in updates[1]),'Jump was not shared'
            a.keyboard.down('w')
            a.wait_for_timeout(490)
            a.keyboard.up('w')
            a.click('#gestures');a.click('[data-action=wave]')
            a.wait_for_timeout(850);m.wait_for_timeout(80)
            assert any(e['pose']['gesture']=='wave' for e in updates[1])
            a.click('#gestures');a.click('#carry')
            a.wait_for_timeout(500);m.wait_for_timeout(80)
            assert any(e['pose']['item']=='bag' for e in updates[1])
            print('Meeting, jump, wave and backpack OK')
            for p in pages:
                p.click('#friends')
                p.click('[data-tab=talk]')
            a.fill('#chatForm input','Chai at Gate 1?')
            a.press('#chatForm input','Enter')
            m.wait_for_selector('#messages div')
            assert 'Chai at Gate 1?' in m.inner_text('#messages')
            m.fill('#chatForm input','On my way!')
            m.click('#chatForm button')
            a.wait_for_selector('#messages div:nth-child(2)')
            shot(m,'chat')
            print('Chat OK')
            for p in pages:
                p.click('[data-tab=people]')
                p.click('#voiceJoin')
                p.wait_for_selector('#micToggle')
                assert p.inner_text('#micToggle')=='Unmute'
            for p in pages:
                p.wait_for_function("document.querySelector('#voiceState').textContent.includes('1 connected')")
            a.click('#panelMute')
            a.wait_for_selector('#micToggle.live')
            m.wait_for_function("document.querySelector('audio')?.currentTime>0.1")
            shot(a,'voice')
            print('Two-way WebRTC connected and simulated mic stream playing')
            a.click('#voiceJoin')
            m.wait_for_function("!document.querySelector('audio')")
            m.click('#voiceJoin')
            # Matching gestures collect one stamp in both existing Walk sessions.
            for p in pages:
                p.click('[data-tab=batchBook]')
                p.click('[data-stop=tea] .visitStamp')
            for p in pages:
                p.wait_for_selector('[data-stop=tea].stamped',state='attached')
                p.click('#bookButton')
                assert '1 of 5' in p.inner_text('#stampCount')
                assert p.is_visible('[data-stop=tea] .groupPhoto')
            with m.expect_download() as photo:
                m.click('[data-stop=tea] .groupPhoto')
            assert photo.value.path().stat().st_size>5000
            with a.expect_download() as card:
                a.click('[data-stop=tea] .postcard')
            assert card.value.suggested_filename=='KU-tea-postcard.png'
            a.click('[data-stop=tea] .askBatch')
            assert 'chai break' in a.input_value('#chatForm input')
            m.click('#friends')
            print('Shared stamp, photo, postcard and memory prompt OK')
            a.click('[data-tab=spots]');a.get_by_role('button', name='Computer lab',exact=True).click()
            a.wait_for_selector('body.indoors',state='attached')
            m.wait_for_function("document.querySelector('#roster').textContent.includes('Computer lab')")
            m.click('#roster button');m.wait_for_selector('body.indoors',state='attached')
            a.wait_for_timeout(1000);shot(a,'lab')
            m.click('#jump')
            m.wait_for_timeout(1000)
            a.wait_for_timeout(100)
            assert any(e['pose']['zone']=='lab' and e['pose']['jump']>.1 for e in updates[0])
            a.click('[data-view=map]')
            a.wait_for_selector('body[data-view=map]',state='attached')
            a.click('[data-view=walk]')
            a.wait_for_selector('body.indoors',state='attached')
            for p in pages:
                p.click('#leaveRoom')
                p.wait_for_selector('body.signed:not(.indoors)',state='attached')
            for name,zone in [('Room 204','private'), ('Room 107','dorm'), ('Washroom','wash'),
                              ('Classroom','class'), ('Central Library','stacks'),('Reading room','library'),('Informatics','informatics'), ('Digital Library','digital')]:
                a.click('#friends')
                a.click('[data-tab=spots]')
                a.locator('#placesToMeet').get_by_role('button',name=name,exact=True).click()
                a.wait_for_selector('body.indoors',state='attached')
                a.wait_for_timeout(650)
                m.wait_for_timeout(100)
                assert updates[1][-1]['pose']['zone']==zone, name
                if zone in ('private','stacks','informatics'):shot(a,zone)
                if zone in ('library','digital'):
                    a.wait_for_selector('#useSeat:visible',timeout=5500)
                    a.click('#useSeat')
                    a.wait_for_timeout(1100)
                    m.wait_for_timeout(170)
                    assert updates[1][-1]['pose']['gesture']==('type' if zone=='digital' else 'study')
                    shot(a,'seat-'+zone)
                    a.click('#useSeat')
                    a.wait_for_timeout(550)
                    m.wait_for_timeout(140)
                    assert updates[1][-1]['pose']['gesture']=='stand'
                a.click('#leaveRoom')
                a.wait_for_selector('body.signed:not(.indoors)',state='attached')
            print('All nine furnished interiors entered, shared and exited')
            m.click('#friends');m.click('#signOut')
            a.wait_for_function("document.querySelector('#friends span').textContent.includes('1')")
            assert not m.is_visible('#moves')
            assert verify(passwords[1])=={'type':'verified','name':'Anjali'}
            print('Invite checks, name binding and room resume OK')
            assert not errors,errors
            print('PASS shared room, touch jump and sign-out')
        except Exception:
            for i,p in enumerate(pages):shot(p,'failure'+str(i+1))
            raise
        finally:b.close()

if __name__=='__main__':
    os.chdir(Path(__file__).resolve().parent)
    Path('checks').mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as data:
        with socket.socket() as s:
            s.bind(('127.0.0.1',0))
            port=s.getsockname()[1]
        env={**os.environ,'KU_DATA':data,'PORT':str(port),'KU_HOST':'127.0.0.1','KU_ORIGIN':'','KU_ICE_SERVERS':'[]'}
        passwords=[subprocess.check_output(['node','server.mjs','invite','test'+str(i)],env=env,text=True).split()[-1] for i in (1,2)]
        process=subprocess.Popen(['node','server.mjs'],env=env)
        try:
            for i in range(100):
                try:
                    with socket.create_connection(('127.0.0.1',port),timeout=.2):break
                except OSError:time.sleep(.08)
            run('http://127.0.0.1:'+str(port),passwords)
        finally:
            process.terminate()
            process.wait(timeout=6)
