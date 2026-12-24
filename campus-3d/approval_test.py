"""Browser-level check of device approval and both new guest entrances."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import secrets, sys, re
from urllib.parse import urlparse

url = sys.argv[1]
assert urlparse(url).hostname in ('127.0.0.1', 'rohitmittakola.github.io')
owner = re.search(r'Password\s+(\S+)',Path(sys.argv[2]).read_text()).group(1)
n = str(10000 + secrets.randbelow(69000))
uid = 'demo' + n

def shot(p,s):
    p.screenshot(path='checks/shared-' + s + '.png')

def sign(p,uid,password):
    p.fill('#credentials input[name=id]',uid)
    p.fill('#credentials input[name=password]',password)
    p.click('#credentials .primarySocial')
    p.wait_for_selector('#chooseStudent:not([hidden])')

with sync_playwright() as pw:
    b = pw.chromium.launch(channel='chrome', headless=True,args=['--enable-unsafe-swiftshader','--no-proxy-server'])
    a = b.new_page(viewport={'width':1240,'height':800})
    m = b.new_page(viewport={'width':392,'height':840}, has_touch=True)
    faults = []
    try:
        for p in [a,m]:
            p.on('pageerror',lambda e:faults.append(str(e)))
            p.set_default_timeout(27500)
            p.goto(url)
            p.wait_for_selector('#signIn[open]')
        sign(a,'rohit',owner)
        a.click('#ownerProfile')
        a.wait_for_selector('#memberList h3')
        m.click('#register')
        m.fill('#requestForm input[name=id]',uid)
        m.fill('#requestForm input[name=campusName]','Test '+n)
        m.fill('#requestForm input[name=password]','password'+n)
        m.click('#requestForm .primarySocial')
        m.wait_for_selector('#pairCode:visible')
        code=m.inner_text('#pairCode')
        assert len(code)==8
        a.click('#refreshMembers')
        row=a.locator('#memberList form').filter(has_text=uid)
        row.locator('input').wait_for()
        shot(a,'owner')
        row.locator('input').fill(code)
        row.get_by_text('Approve',exact=True).click()
        row.get_by_text('Revoke',exact=True).wait_for()
        print('Owner approved disposable request',flush=True)
        sign(m,uid,'password'+n)
        m.check('input[value=kurti]')
        m.click('#chooseStudent .primarySocial')
        m.wait_for_selector('body.signed',state='attached')
        m.click('#friends');m.click('[data-tab=spots]')
        m.get_by_role('button',name='Informatics',exact=True).click()
        m.wait_for_selector('body.indoors',state='attached')
        m.wait_for_timeout(1300)
        shot(m,'mobile-hall')
        m.click('#nextRoom')
        m.wait_for_function("document.querySelector('#enterRoom').textContent==='Classroom'")
        m.click('#nextRoom')
        m.wait_for_function("document.querySelector('#enterRoom').textContent==='Classroom'&& document.querySelector('#nextRoom').textContent==='Computer lab'")
        print('Phone hall and computer lab passed',flush=True)
        row.get_by_text('Revoke',exact=True).click()
        row.get_by_text('Confirm',exact=True).click()
        row.wait_for(state='detached')
        m.wait_for_selector('body:not(.signed)',state='attached')
        print('Revocation disconnected the student',flush=True)
        a.click('#closeOwner')
        a.click('#signIn .dismissSocial')
        a.click('#inside')
        a.wait_for_selector('body.indoors',state='attached')
        a.wait_for_selector('#enterRoom')
        a.wait_for_timeout(600)
        shot(a,'guest-library')
        a.click('#enterRoom');a.click('#leaveRoom')
        a.wait_for_selector('body:not(.indoors)',state='attached')
        assert not faults,faults
        print('Guest library, reading room and exit passed',flush=True)
    except Exception:
        for i,p in enumerate([a,m]):
            if not p.is_visible('input[type=password]'):shot(p,'adminfail'+str(i))
        print(faults)
        raise
    finally:
        try:
            if a.is_visible('#memberAccess'):
                a.click('#refreshMembers');a.wait_for_timeout(950)
                row=a.locator('#memberList form').filter(has_text=uid)
                if row.count():
                    row.locator('.removeMember').click()
                    row.get_by_text('Confirm',exact=True).click()
                    row.wait_for(state='detached')
        finally:b.close()
