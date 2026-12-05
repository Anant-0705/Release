import {chromium} from 'playwright';
import {existsSync,mkdirSync,writeFileSync} from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import ExcelJS from 'exceljs';
import {execFileSync} from 'node:child_process';

const executablePath=process.env.BROWSER_PATH || ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(existsSync);
const browser=await chromium.launch({executablePath,headless:true});
const context=await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true,permissions:['clipboard-read','clipboard-write']});
const page=await context.newPage(),errors=[];
page.on('pageerror',e=>errors.push(e.message));
mkdirSync('work/test-output',{recursive:true});
try{
 await page.goto('http://localhost:4318');await page.getByRole('heading',{name:'The Last Train',exact:true}).waitFor();await page.waitForFunction(()=>document.querySelector('canvas')?.toDataURL().length>10000);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'desktop horizontal overflow');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+100),'desktop should need little or no scrolling');
 await page.getByRole('radio').nth(1).click();assert.match(await page.locator('.youtube-preview-copy h3').innerText(),/Two Strangers/);
 await page.getByLabel('Your selected title').fill('A title edited by the creator');assert.equal(await page.locator('.youtube-preview-copy h3').innerText(),'A title edited by the creator');
 await page.getByLabel('Copy selected title').click();assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'A title edited by the creator');
 await page.getByLabel('YouTube description').fill('A carefully edited release description.');
 await page.getByLabel('Cover text').fill('Last train home');await page.waitForTimeout(300);
 await page.getByRole('button',{name:'Download kit',exact:true}).click();
 const downloadEvent=page.waitForEvent('download');await page.getByRole('button',{name:'Complete kit Excel, thumbnail, plain text, and JSON'}).click();const downloaded=await downloadEvent;const file=await downloaded.path();
 const zip=await JSZip.loadAsync(await import('node:fs/promises').then(fs=>fs.readFile(file)));
 assert.ok(zip.file('thumbnail.jpg'));assert.ok(zip.file('release.json'));assert.match(await zip.file('release.txt').async('string'),/carefully edited/);
 const excel=Object.keys(zip.files).find(x=>x.endsWith('.xlsx'));const workbook=new ExcelJS.Workbook();await workbook.xlsx.load(await zip.file(excel).async('nodebuffer'));assert.equal(workbook.worksheets.length,4);assert.equal(workbook.getWorksheet('Release').getCell('B6').value,'A title edited by the creator');
 await page.getByLabel('Close dialog').click();
 await page.waitForTimeout(800);await page.reload();await page.getByRole('heading',{name:'The Last Train',exact:true}).waitFor();assert.equal(await page.getByLabel('Your selected title').inputValue(),'A title edited by the creator');
 await page.getByRole('tab',{name:'Research',exact:false}).click();await page.getByRole('button',{name:'Check live sources'}).click();await page.getByRole('alert').waitFor();assert.match(await page.getByRole('alert').innerText(),/YouTube Data API key|connect/i);
 await page.getByLabel('Dismiss error').click();
 await page.getByRole('button',{name:'Review & publish'}).click();assert.equal(await page.getByRole('button',{name:'Approve & upload'}).isDisabled(),true);await page.getByLabel('Close dialog').click();
 execFileSync('ffmpeg',['-y','-f','lavfi','-i','color=c=0x315a41:s=320x180:r=24:d=1','-vf','drawbox=x=20:y=20:w=80:h=80:color=white:t=fill','-c:v','libx264','-pix_fmt','yuv420p','-movflags','+faststart','work/test-output/sample.mp4'],{stdio:'ignore',windowsHide:true});
 await page.locator('input[type=file]').first().setInputFiles(path.resolve('work/test-output/sample.mp4'));await page.waitForFunction(()=>document.querySelector('video')?.videoWidth>0);await page.getByRole('button',{name:'Use current frame'}).click();await page.waitForFunction(()=>document.querySelector('.thumbnail-section>.small-note')?.textContent.includes('Your image'));
 await page.getByRole('button',{name:'Load example',exact:true}).click();await page.waitForTimeout(800);
 for(const width of [1440,1280,768,390]){await page.setViewportSize({width,height:width===390?844:width===768?1024:900});await page.waitForTimeout(250);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,`${width}px horizontal overflow`);}
 await page.getByRole('tab',{name:'Your brief',exact:true}).click();assert.equal(await page.getByLabel('Release name',{exact:true}).isVisible(),true);await page.getByRole('tab',{name:'Preview',exact:true}).click();assert.equal(await page.getByLabel('Cover text').isVisible(),true);await page.getByRole('tab',{name:'Release kit',exact:true}).first().click();
 await page.getByLabel('Settings and connections').click();await page.getByRole('heading',{name:'Connections',exact:true}).waitFor();await page.keyboard.press('Escape');assert.equal(await page.locator('dialog[open]').count(),0);
 assert.deepEqual(errors,[],'browser runtime errors');
 console.log('PASS: title and description editing, live preview, clipboard, ZIP/Excel contents, autosave, research setup error, publish approval gate, video frame capture, phone navigation, dialogs, and overflow at 1440/1280/768/390.');
 writeFileSync('work/test-output/browser-result.json',JSON.stringify({passed:true,checks:15,viewports:[1440,1280,768,390],errors},null,2));
}catch(e){await page.screenshot({path:'work/test-output/browser-failure.png',fullPage:true});throw e;}finally{await browser.close();}
