export function kitText(brief,kit,selected,research){
 return `${kit.titles[selected]?.text || brief.name}\n\n${kit.description}\n\n${kit.hashtags.map(h=>h.tag).join(' ')}\n\nEDITORIAL NOTES\n${kit.titles[selected]?.reason || ''}\n${kit.hashtags.map(h=>`${h.tag}: ${h.reason}`).join('\n')}\n\n${kit.thumbnailReason}\n\nPROVENANCE\n${kit.provenance.type==='example'?'Illustrative sample; not generated from your video.':`Generated ${kit.provenance.generatedAt} with ${kit.provenance.model}. Video analyzed: ${kit.provenance.videoAnalyzed?'yes':'no'}.`}\n${research?`Research checked ${research.checkedAt}. ${research.disclaimer}\n${research.titleMatches.map(s=>`${s.title}: ${s.url}`).join('\n')}`:'Live title and hashtag research has not been run.'}`;
}
export function download(blob,name){const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),3000);}
function safeCell(value){return typeof value==='string' && /^[=+\-@\t\r]/.test(value)?`'${value}`:value;}
export async function makeWorkbook(brief,kit,selected,research){
 const {default:ExcelJS}=await import('exceljs');const workbook=new ExcelJS.Workbook();workbook.creator='Release';
 const sheet=(name,headers,rows,widths)=>{const s=workbook.addWorksheet(name);s.addRow(headers);rows.forEach(row=>s.addRow(row.map(safeCell)));s.views=[{state:'frozen',ySplit:1}];s.getRow(1).font={bold:true,color:{argb:'FFFFFFFF'}};s.getRow(1).fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF234D3D'}};s.columns.forEach((c,i)=>{c.width=widths[i] || 40;c.alignment={wrapText:true,vertical:'top'};});return s;};
 sheet('Release',['Field','Value'],[['Official name',brief.name],['Creator',brief.artist],['Type',brief.kind],['Language',brief.language],['Selected title',kit.titles[selected]?.text],['Description',kit.description],['Hashtags',kit.hashtags.map(h=>h.tag).join(' ')],['Summary to verify',kit.summary],['Credits supplied',brief.credits],['Source',kit.provenance.type==='example'?'Illustrative sample':kit.provenance.model],['Video analyzed',kit.provenance.videoAnalyzed?'Yes':'No']],[25,100]);
 sheet('Title options',['Title','Approach','Why'],kit.titles.map(t=>[t.text,t.approach,t.reason]),[70,22,90]);
 sheet('Hashtags',['Hashtag','Editorial reason'],kit.hashtags.map(h=>[h.tag,h.reason]),[25,100]);
 sheet('Research',['Field','Value'],research?[['Checked at',research.checkedAt],['Query',research.query],['Recent sample size',research.sampleSize],['Limitation',research.disclaimer],...research.titleMatches.map(s=>[s.title,s.url]),...research.hashtagEvidence.flatMap(h=>h.sources.map(s=>[h.tag,`${s.title} — ${s.url}`]))]:[['Status','Not checked. No live uniqueness or trend claims.']],[45,100]);
 return workbook.xlsx.writeBuffer();
}
