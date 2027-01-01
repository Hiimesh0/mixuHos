import{C as e,L as t,M as n,Q,U,et as a,h,i,it as c,k,m,st as p,y as ee}from"./index-DEbrxMNG.js";import{t as te}from"./chevron-left-hy13L2Ed.js";import{n as ne,t as re}from"./chevrons-right-DNND-TbP.js";import{t as f}from"./search-M_va_Q5s.js";import{t as ie}from"./save-D9JdF0qI.js";import{t as ae}from"./pen-jXA5GYE-.js";import{t as oe}from"./trash-BJxXQoLc.js";import{t as se}from"./square-NHQk_N8h.js";import{t as ce}from"./square-check-big-FBYDHTbq.js";import{t as le}from"./circle-alert-CjpRSQXF.js";import{t as ue}from"./circle-check-wQD2MRKO.js";import{t as de}from"./eye-CnKpYxmn.js";import{t as et}from"./pen-line-4kXkYTyo.js";import{t as tt}from"./plus-eNsfxxRF.js";import{d}from"./masterApi-CATWBd59.js";import{n as nt}from"./patientApi-DqUo_svj.js";import{t as rt}from"./useAutoDismissNotification-DeVoKOVQ.js";import{n as it}from"./useFormKeyboardNavigation-BE6HD7f3.js";var u={name:`list`,size:24,node:[[`path`,{d:`M3 5h.01`,key:`18ugdj`}],[`path`,{d:`M3 12h.01`,key:`nlz23k`}],[`path`,{d:`M3 19h.01`,key:`noohij`}],[`path`,{d:`M8 5h13`,key:`1pao27`}],[`path`,{d:`M8 12h13`,key:`1za7za`}],[`path`,{d:`M8 19h13`,key:`m83p4d`}]]};u.node;var at=Q(u),o=p(c(),1),g=/^(IMPRESSION|CONCLUSION|COMMENTS|RECOMMENDATION|RECOMMENDATIONS|REMARKS?|OPINION)\s*[:-]\s*(.*)$/i,_=/^[\s\t]*([•\-*–—\u2022\u25CF\u25BA]|\d+[.)])\s*/,v=/^([A-Z0-9\s&/()_\-+]{2,35})\s*:\s*(.*)$/;function y(e){if(!e||!e.trim())return{items:[],impressionLines:[],rawText:``};let t=e.replace(/\r\n/g,`
`).replace(/\r/g,`
`).split(`
`),n=[],Q=[],U,a=!1;return t.forEach((e,t)=>{let h=e.trim();if(!h)return;let i=h.match(g);if(i){a=!0,U=i[1].toUpperCase();let e=i[2].trim();e&&Q.push(e);return}if(a){let e=h.replace(_,``).trim();e&&Q.push(e);return}let c=h.replace(_,``).trim();if(!c)return;let k=c.match(v);if(k&&k[1].length<35){let e=k[1].trim()+`:`,Q=k[2].trim();n.push({id:`bullet-${t}-${Date.now()}`,bulletText:c,label:e,content:Q||c})}else n.push({id:`bullet-${t}-${Date.now()}`,bulletText:c,content:c})}),{items:n,impressionTitle:U,impressionLines:Q,rawText:e}}var b={pageContainer:`_pageContainer_1v77b_1`,header:`_header_1v77b_14`,pageTitle:`_pageTitle_1v77b_22`,badge:`_badge_1v77b_31`,formContainer:`_formContainer_1v77b_44`,mainSection:`_mainSection_1v77b_51`,fieldGroup:`_fieldGroup_1v77b_62`,label:`_label_1v77b_69`,input:`_input_1v77b_79`,select:`_select_1v77b_92`,textarea:`_textarea_1v77b_110`,actionBar:`_actionBar_1v77b_132`,navControls:`_navControls_1v77b_143`,navBtn:`_navBtn_1v77b_148`,middleActions:`_middleActions_1v77b_167`,rightActions:`_rightActions_1v77b_173`,secondaryBtn:`_secondaryBtn_1v77b_179`,primaryBtn:`_primaryBtn_1v77b_200`,dangerBtn:`_dangerBtn_1v77b_220`,checkboxItem:`_checkboxItem_1v77b_240`,formCard:`_formCard_1v77b_259`,section:`_section_1v77b_259`,topHeader:`_topHeader_1v77b_260`,fieldGroupHorizontal:`_fieldGroupHorizontal_1v77b_261`,formRow:`_formRow_1v77b_261`,inputWithUnit:`_inputWithUnit_1v77b_261`,alertSuccess:`_alertSuccess_1v77b_278`,alertError:`_alertError_1v77b_292`,modalOverlay:`_modalOverlay_1v77b_328`,modalContent:`_modalContent_1v77b_340`,modalHeader:`_modalHeader_1v77b_353`,modalTitle:`_modalTitle_1v77b_362`,modalCloseBtn:`_modalCloseBtn_1v77b_372`,modalBody:`_modalBody_1v77b_389`,modalFooter:`_modalFooter_1v77b_397`,searchToolbar:`_searchToolbar_1v77b_408`,searchBox:`_searchBox_1v77b_414`,filterRow:`_filterRow_1v77b_434`,filterSelect:`_filterSelect_1v77b_441`,tableWrapper:`_tableWrapper_1v77b_452`,modalTable:`_modalTable_1v77b_459`,tableRow:`_tableRow_1v77b_481`,tableRowSelected:`_tableRowSelected_1v77b_490`,badgeActive:`_badgeActive_1v77b_494`,badgeInactive:`_badgeInactive_1v77b_504`,emptyState:`_emptyState_1v77b_514`,detailsHeaderRow:`_detailsHeaderRow_1v77b_526`,detailsToolbar:`_detailsToolbar_1v77b_534`,toolbarBtn:`_toolbarBtn_1v77b_540`,toolbarBtnActive:`_toolbarBtnActive_1v77b_561`,liveBulletPreviewBox:`_liveBulletPreviewBox_1v77b_568`,liveBulletItem:`_liveBulletItem_1v77b_580`,liveBulletDot:`_liveBulletDot_1v77b_589`,liveBulletLabel:`_liveBulletLabel_1v77b_598`,liveImpressionCard:`_liveImpressionCard_1v77b_604`,previewBackdrop:`_previewBackdrop_1v77b_614`,previewContainer:`_previewContainer_1v77b_628`,previewToolbar:`_previewToolbar_1v77b_637`,previewToolbarLeft:`_previewToolbarLeft_1v77b_650`,previewPatientSelect:`_previewPatientSelect_1v77b_656`,previewDocumentSheet:`_previewDocumentSheet_1v77b_673`,docDepartmentHeader:`_docDepartmentHeader_1v77b_685`,docDepartmentName:`_docDepartmentName_1v77b_692`,docDepartmentSub:`_docDepartmentSub_1v77b_701`,docPatientTable:`_docPatientTable_1v77b_709`,docInfoLabel:`_docInfoLabel_1v77b_725`,docInfoVal:`_docInfoVal_1v77b_731`,docTitleSection:`_docTitleSection_1v77b_735`,docMainTitle:`_docMainTitle_1v77b_740`,docSectionHeading:`_docSectionHeading_1v77b_750`,docBulletsContainer:`_docBulletsContainer_1v77b_762`,docBulletItem:`_docBulletItem_1v77b_766`,docBulletDot:`_docBulletDot_1v77b_775`,docBulletText:`_docBulletText_1v77b_784`,docBulletLabel:`_docBulletLabel_1v77b_788`,docImpressionBox:`_docImpressionBox_1v77b_794`,docImpressionTitle:`_docImpressionTitle_1v77b_804`,docImpressionLine:`_docImpressionLine_1v77b_813`,docSignaturesFooter:`_docSignaturesFooter_1v77b_824`,docSigBlock:`_docSigBlock_1v77b_832`,docSigTitle:`_docSigTitle_1v77b_836`,docSigSubtitle:`_docSigSubtitle_1v77b_842`},x=m(),S={id:``,groupName:`Sonography`,templateName:``,reportHeader:``,department:`Radiology & Imaging`,details:``,status:`active`},C=[`Sonography`,`Radiology`,`Pathology`,`Cardiology`,`Echo`,`Endoscopy`,`Biochemistry`,`General`],w=()=>{let Q=a(),[c,m]=o.useState([]),[p,u]=o.useState(0),[v,w]=o.useState(S),[T,E]=o.useState(!1),[ot,D]=o.useState(!0),[O,l]=o.useState(!1),[A,st]=o.useState(!0),[ct,j]=o.useState(!1),[M,N]=o.useState(``),[P,lt]=o.useState(`All`),[F,ut]=o.useState(`All`),[dt,I]=o.useState(!1),[en,L]=o.useState(!1),[R,tn]=o.useState([]),[z,nn]=o.useState(null),[B,V]=o.useState(`edit`),H=o.useRef(null),{formRef:rn,handleKeyDown:an}=it(),s=o.useMemo(()=>y(v.details),[v.details]),{notification:W,setNotification:G,dismissNotification:K}=rt();o.useEffect(()=>{nt.getPatients().then(e=>{e.patients&&e.patients.length>0&&tn(e.patients)}).catch(()=>{})},[]);let on=()=>{let e=H.current;if(!e){Y(`details`,(v.details?`${v.details}
`:``)+`• `);return}let t=e.selectionStart,n=e.selectionEnd,Q=v.details||``,U=Q.substring(0,t),a=Q.substring(n),h=U.length>0&&!U.endsWith(`
`)?`
• `:`• `,i=U+h+a;Y(`details`,i),setTimeout(()=>{e.focus();let n=t+h.length;e.setSelectionRange(n,n)},0)},sn=()=>{var e=v.details;let t=e?e.replace(/\r\n/g,`
`).replace(/\r/g,`
`).split(`
`).map(e=>{let t=e.trim();return t?g.test(t)||_.test(t)?t:`• ${t}`:``}).join(`
`):``;Y(`details`,t),G({type:`success`,message:`Report details formatted into clear bullet points.`})},cn=()=>{(function(e,t){let n=window.open(`about:blank`,`_blank`);if(!n){alert(`Please allow popups for this site to open the Report Print document.`);return}let Q=function(e,t){let n=t?.patient,Q=t?.patientName||(n?`${n.firstName} ${n.middleName?`${n.middleName} `:``}${n.lastName}`.trim():`Patient Record`),U=t?.uhid||n?.uhid||e.id,a=t?.age||(n?`${n.age} ${n.ageUnit||`Yrs`}`:`Adult`),h=t?.sex||n?.sex||`Male`,i=t?.refDoctor||n?.hospitalDoctor||n?.referenceBy||`Consulting Physician`,c=t?.reportingDoctor||`Consultant Radiologist / Pathologist`,k=function(e){if(!e)return new Date().toLocaleDateString(`en-GB`,{day:`2-digit`,month:`short`,year:`numeric`});try{let t=new Date(e);return isNaN(t.getTime())?e:t.toLocaleDateString(`en-GB`,{day:`2-digit`,month:`short`,year:`numeric`})}catch{return e}}(t?.reportDate),m=y(e.details);return`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${e.reportHeader||e.templateName} - ${Q}</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 15mm 16mm 15mm 16mm;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    body {
      font-family: Arial, "Helvetica Neue", Helvetica, sans-serif;
      margin: 0;
      padding: 0;
      background-color: #f1f5f9;
      color: #202124;
      font-size: 13px;
      line-height: 1.5;
    }
    .no-print {
      position: sticky;
      top: 0;
      z-index: 9999;
      background: #0f172a;
      color: #fff;
      padding: 12px 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    .no-print-left {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .no-print-title {
      font-weight: 600;
      font-size: 14px;
    }
    .no-print-badge {
      background: #334155;
      padding: 2px 8px;
      border-radius: 4px;
      font-size: 12px;
      color: #94a3b8;
    }
    .print-btn {
      background: #4285F4;
      color: #fff;
      border: none;
      padding: 8px 18px;
      border-radius: 6px;
      font-weight: 600;
      cursor: pointer;
      font-size: 13.5px;
      display: flex;
      align-items: center;
      gap: 6px;
      transition: background 0.15s;
    }
    .print-btn:hover { background: #3367D6; }
    .close-btn {
      background: #475569;
      color: #fff;
      border: none;
      padding: 8px 14px;
      border-radius: 6px;
      cursor: pointer;
      font-size: 13px;
    }
    .close-btn:hover { background: #334155; }

    /* A4 Document Sheet Layout */
    .report-document-sheet {
      width: 210mm;
      min-height: 297mm;
      margin: 20px auto;
      background: #fff;
      padding: 18mm 20mm 20mm 20mm;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
      position: relative;
      display: flex;
      flex-direction: column;
    }

    /* Print media overrides */
    @media print {
      body {
        background: #fff !important;
      }
      .no-print {
        display: none !important;
      }
      .report-document-sheet {
        margin: 0 !important;
        padding: 0 !important;
        box-shadow: none !important;
        width: 100% !important;
        min-height: auto !important;
      }
    }

    /* Department Header */
    .department-header {
      text-align: center;
      padding-bottom: 12px;
      margin-bottom: 14px;
      border-bottom: 2px solid #202124;
    }
    .department-name {
      font-size: 15px;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #202124;
      margin: 0;
    }
    .department-sub {
      font-size: 11px;
      color: #5f6368;
      margin-top: 3px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    /* Patient Information Grid */
    .patient-info-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 18px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 4px;
    }
    .patient-info-table td {
      padding: 7px 12px;
      font-size: 12.5px;
      vertical-align: top;
      border: 1px solid #e2e8f0;
    }
    .info-label {
      font-weight: 700;
      color: #3c4043;
      margin-right: 6px;
    }
    .info-val {
      color: #202124;
    }

    /* Report Title */
    .report-title-section {
      text-align: center;
      margin: 16px 0 20px 0;
    }
    .report-main-title {
      font-size: 16px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      text-decoration: underline;
      color: #202124;
      margin: 0;
    }

    /* Section Heading */
    .section-heading-row {
      margin-top: 10px;
      margin-bottom: 12px;
      padding-bottom: 4px;
      border-bottom: 1px solid #e2e8f0;
    }
    .section-heading-title {
      font-size: 13px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #202124;
    }

    /* Bullet Points Container & Items */
    .report-bullets-container {
      margin-bottom: 22px;
    }
    .report-bullet-item {
      display: flex;
      align-items: baseline;
      margin-bottom: 9px;
      line-height: 1.6;
      font-size: 13px;
      color: #202124;
      page-break-inside: avoid;
    }
    .bullet-marker {
      font-size: 16px;
      line-height: 1;
      color: #4285F4;
      margin-right: 10px;
      flex-shrink: 0;
      user-select: none;
    }
    .bullet-text {
      flex: 1;
    }
    .bullet-label {
      font-weight: 700;
      color: #202124;
      margin-right: 4px;
    }

    /* Impression / Conclusion Box */
    .impression-container {
      margin-top: 18px;
      margin-bottom: 26px;
      padding: 12px 14px;
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-left: 4px solid #4285F4;
      border-radius: 4px;
      page-break-inside: avoid;
    }
    .impression-title {
      font-size: 13px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: #202124;
      margin-bottom: 6px;
    }
    .impression-line {
      font-size: 12.5px;
      line-height: 1.55;
      color: #202124;
      margin-bottom: 4px;
    }
    .impression-line:last-child {
      margin-bottom: 0;
    }

    /* Signatures Footer */
    .signatures-footer {
      margin-top: auto;
      padding-top: 24px;
      border-top: 1px solid #e2e8f0;
      display: flex;
      justify-content: space-between;
      page-break-inside: avoid;
    }
    .sig-block {
      max-width: 260px;
    }
    .sig-title {
      font-weight: 700;
      font-size: 13px;
      color: #202124;
    }
    .sig-subtitle {
      font-size: 11.5px;
      color: #5f6368;
      margin-top: 2px;
    }

    /* Document Footer Note */
    .doc-footer-disclaimer {
      margin-top: 16px;
      padding-top: 8px;
      border-top: 1px dashed #cbd5e1;
      text-align: center;
      font-size: 10.5px;
      color: #80868b;
      page-break-inside: avoid;
    }
  </style>
</head>
<body>
  <!-- Non-printable top action bar -->
  <div class="no-print">
    <div class="no-print-left">
      <div class="no-print-title">${e.templateName}</div>
      <div class="no-print-badge">${e.groupName} • ${e.id}</div>
    </div>
    <div style="display: flex; gap: 8px;">
      <button type="button" class="close-btn" onclick="window.close()">Close Window</button>
      <button type="button" class="print-btn" onclick="window.print()">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="6 9 6 2 18 2 18 9"></polyline>
          <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
          <rect x="6" y="14" width="12" height="8"></rect>
        </svg>
        Print Report (A4)
      </button>
    </div>
  </div>

  <!-- Pure A4 Document Page Sheet -->
  <div class="report-document-sheet">
    <!-- Department Diagnostic Header -->
    <header class="department-header">
      <h1 class="department-name">DEPARTMENT OF ${(e.groupName||`DIAGNOSTICS`).toUpperCase()} & IMAGING</h1>
      <div class="department-sub">${e.department||`Clinical Diagnostic Services`} • Investigation Report</div>
    </header>

    <!-- Patient Information Grid -->
    <table class="patient-info-table">
      <tr>
        <td style="width: 50%;">
          <span class="info-label">Patient Name:</span>
          <span class="info-val"><strong>${Q}</strong></span>
        </td>
        <td style="width: 25%;">
          <span class="info-label">UHID:</span>
          <span class="info-val" style="font-weight: 700; color: #4285F4;">${U}</span>
        </td>
        <td style="width: 25%;">
          <span class="info-label">Date:</span>
          <span class="info-val">${k}</span>
        </td>
      </tr>
      <tr>
        <td>
          <span class="info-label">Ref. Doctor:</span>
          <span class="info-val">${i}</span>
        </td>
        <td>
          <span class="info-label">Age / Sex:</span>
          <span class="info-val">${a} / ${h}</span>
        </td>
        <td>
          <span class="info-label">Modality:</span>
          <span class="info-val">${e.groupName}</span>
        </td>
      </tr>
    </table>

    <!-- Central Underlined Report Title -->
    <div class="report-title-section">
      <h2 class="report-main-title">${e.reportHeader||e.templateName}</h2>
    </div>

    <!-- Section Heading -->
    <div class="section-heading-row">
      <span class="section-heading-title">Details of the Report</span>
    </div>

    <!-- Bullet Points Findings Body -->
    <div class="report-bullets-container">
      ${m.items.length>0?m.items.map(e=>`
        <div class="report-bullet-item">
          <span class="bullet-marker">&#8226;</span>
          <div class="bullet-text">
            ${e.label?`<strong class="bullet-label">${e.label}</strong>`:``}
            <span>${e.content}</span>
          </div>
        </div>
      `).join(``):`
        <div style="padding: 12px; color: #5f6368; font-style: italic;">
          No specific report observations entered for this template.
        </div>
      `}
    </div>

    <!-- Impression / Conclusion Box (if present in template details) -->
    ${m.impressionLines.length>0?`
      <div class="impression-container">
        <div class="impression-title">${m.impressionTitle||`IMPRESSION / CONCLUSION`}:</div>
        <div class="impression-content">
          ${m.impressionLines.map(e=>`
            <div class="impression-line">• ${e}</div>
          `).join(``)}
        </div>
      </div>
    `:``}

    <!-- Signatures Block -->
    <footer class="signatures-footer">
      <div class="sig-block">
        <div class="sig-title">Prepared By</div>
        <div class="sig-subtitle">Medical Transcriptionist / Lab Technologist</div>
      </div>
      <div class="sig-block" style="text-align: right;">
        <div class="sig-title">${c}</div>
        <div class="sig-subtitle">Authorized Medical Signatory</div>
      </div>
    </footer>

    <!-- Medico-legal / Authentication Note -->
    <div class="doc-footer-disclaimer">
      This diagnostic report is electronically verified and generated via authorized hospital diagnostic protocols.
    </div>
  </div>
</body>
</html>`}(e,t);n.document.open(),n.document.write(Q),n.document.close()})(v,{patient:z})},q=o.useCallback(async()=>{D(!0);try{let e=(await d.getReportTemplates()).templates||[];m(e),e.length>0?(u(0),w(e[0]),E(!1)):(w(S),E(!0))}catch(e){let t=e instanceof Error?e.message:`Failed to connect to report templates storage.`;G({type:`error`,message:t})}finally{D(!1)}},[G]);o.useEffect(()=>{q()},[q]);let J=e=>{e>=0&&e<c.length&&(u(e),w(c[e]),E(!1),K())},Y=(e,t)=>{w(n=>({...n,[e]:t}))},X=()=>!v.groupName||!v.groupName.trim()?`Group Name is required.`:!v.templateName||v.templateName.trim().length<2?`Template Name is required and must be at least 2 characters.`:!v.details||!v.details.trim()?`Report Template Details/Content cannot be empty.`:null,Z=async()=>{if(!T){E(!0);let e=`TPL-${String(c.length+1).padStart(3,`0`)}`;w({...S,id:e}),G({type:`success`,message:`New report template initialized. Enter template details and click "Save Template" to record.`});return}let e=X();if(e)G({type:`error`,message:e});else{l(!0);try{let e=await d.createReportTemplate(v);G({type:`success`,message:`Template "${e.template.templateName}" created successfully with ID ${e.template.id}.`});let t=[...c,e.template];m(t),u(t.length-1),w(e.template),E(!1)}catch(e){let t=e instanceof Error?e.message:`Failed to save template.`;G({type:`error`,message:t})}finally{l(!1)}}},r=async()=>{if(T){Z();return}let e=X();if(e)G({type:`error`,message:e});else{l(!0);try{let e=await d.updateReportTemplate(v.id,v);G({type:`success`,message:`Template "${e.template.templateName}" (${e.template.id}) updated successfully.`});let t=[...c];t[p]=e.template,m(t),w(e.template)}catch(e){let t=e instanceof Error?e.message:`Failed to update template.`;G({type:`error`,message:t})}finally{l(!1)}}},ln=async e=>{if(v.id){l(!0);try{let t=await d.deleteReportTemplate(v.id,e);if(G({type:`success`,message:t.message}),I(!1),t.action===`deleted`){let e=c.filter(e=>e.id!==v.id);if(m(e),e.length>0){let t=Math.min(p,e.length-1);u(t),w(e[t])}else w(S),E(!0)}else{let e=[...c];e[p]={...e[p],status:`inactive`},m(e),w(e=>({...e,status:`inactive`}))}}catch(e){let t=e instanceof Error?e.message:`Operation failed.`;G({type:`error`,message:t})}finally{l(!1)}}},$=o.useMemo(()=>c.filter(e=>{if(F!==`All`&&e.status!==F||P!==`All`&&e.groupName!==P)return!1;if(M.trim()){let t=M.toLowerCase().trim();if(!(e.templateName.toLowerCase().includes(t)||e.id.toLowerCase().includes(t)||e.reportHeader&&e.reportHeader.toLowerCase().includes(t)||e.groupName.toLowerCase().includes(t)||e.department&&e.department.toLowerCase().includes(t)||e.details.toLowerCase().includes(t)))return!1}return!0}),[c,M,P,F]);return x.jsxs(`div`,{className:b.pageContainer,children:[x.jsxs(`div`,{className:b.header,children:[x.jsx(`span`,{className:b.badge,children:T?`New (Total: ${c.length})`:`${c.length>0?p+1:0} Of ${c.length}`}),x.jsx(`h1`,{className:b.pageTitle,children:`Report Template`}),x.jsxs(`span`,{style:{fontSize:`13px`,fontWeight:600,color:`var(--primary)`,background:`var(--primary-soft, #e8f0fe)`,padding:`6px 12px`,borderRadius:`6px`},children:[`ID: `,T?`${v.id||`Pending`}`:v.id||`--`]})]}),W&&x.jsxs(`div`,{className:W.type===`success`?b.alertSuccess:b.alertError,role:`alert`,children:[x.jsxs(`div`,{style:{display:`flex`,alignItems:`center`,gap:`8px`},children:[W.type===`success`?x.jsx(ue,{size:18}):x.jsx(le,{size:18}),x.jsx(`span`,{children:W.message})]}),x.jsx(`button`,{type:`button`,onClick:K,style:{background:`none`,border:`none`,cursor:`pointer`,color:`inherit`},"aria-label":`Dismiss notification`,children:x.jsx(h,{size:16})})]}),x.jsx(`form`,{ref:rn,onKeyDown:an,onSubmit:e=>{e.preventDefault(),r()},className:b.formContainer,children:x.jsxs(`div`,{className:b.mainSection,children:[x.jsxs(`div`,{className:b.fieldGroup,children:[x.jsx(`label`,{className:b.label,children:`Group Name :`}),x.jsx(`select`,{className:b.select,style:{flex:1},value:v.groupName,onChange:e=>Y(`groupName`,e.target.value),children:C.map(e=>x.jsx(`option`,{value:e,children:e},e))}),x.jsx(`label`,{className:b.label,style:{width:`100px`},children:`Department :`}),x.jsx(`input`,{type:`text`,className:b.input,placeholder:`e.g. Radiology, Sonography`,value:v.department||``,onChange:e=>Y(`department`,e.target.value)})]}),x.jsxs(`div`,{className:b.fieldGroup,children:[x.jsx(`label`,{className:b.label,children:`TemplateName :`}),x.jsx(`input`,{type:`text`,className:b.input,placeholder:`e.g. COLOR DOPPLER BOTH UPPER LIMB`,value:v.templateName,onChange:e=>Y(`templateName`,e.target.value)})]}),x.jsxs(`div`,{className:b.fieldGroup,children:[x.jsx(`label`,{className:b.label,children:`ReportHeader :`}),x.jsx(`input`,{type:`text`,className:b.input,placeholder:`e.g. BILATERAL UPPER LIMB DOPPLER`,value:v.reportHeader||``,onChange:e=>Y(`reportHeader`,e.target.value)})]}),x.jsxs(`div`,{className:b.fieldGroup,style:{alignItems:`flex-start`,flexDirection:`column`},children:[x.jsxs(`div`,{className:b.detailsHeaderRow,children:[x.jsxs(`div`,{style:{display:`flex`,alignItems:`center`,gap:`8px`},children:[x.jsx(`label`,{className:b.label,style:{textAlign:`left`,width:`auto`,paddingTop:0},children:`Details of the Report :`}),x.jsxs(`span`,{style:{fontSize:`12px`,color:`var(--text-muted)`},children:[`(`,s.items.length,` Bullet Points)`]})]}),x.jsxs(`div`,{className:b.detailsToolbar,children:[x.jsxs(`button`,{type:`button`,className:b.toolbarBtn,onClick:on,title:`Insert a bullet point at cursor (•)`,children:[x.jsx(tt,{size:13}),` Add Bullet`]}),x.jsxs(`button`,{type:`button`,className:b.toolbarBtn,onClick:sn,title:`Automatically convert lines into bullet points`,children:[x.jsx(at,{size:13}),` Format as Bullets`]}),x.jsxs(`button`,{type:`button`,className:`${b.toolbarBtn} ${B===`edit`?b.toolbarBtnActive:``}`,onClick:()=>V(`edit`),title:`Edit raw text`,children:[x.jsx(et,{size:13}),` Edit Text`]}),x.jsxs(`button`,{type:`button`,className:`${b.toolbarBtn} ${B===`preview`?b.toolbarBtnActive:``}`,onClick:()=>V(`preview`),title:`Preview bullet points alignment`,children:[x.jsx(de,{size:13}),` Live Preview`]})]})]}),B===`edit`?x.jsx(`textarea`,{ref:H,className:b.textarea,rows:12,style:{width:`100%`,minHeight:`260px`,fontFamily:`monospace, sans-serif`,fontSize:`13px`,lineHeight:1.6},placeholder:`Enter structured findings, clinical remarks, observations, impressions... (Each line can start with • or SECTION:)`,value:v.details,onChange:e=>Y(`details`,e.target.value)}):x.jsxs(`div`,{className:b.liveBulletPreviewBox,children:[s.items.length===0?x.jsx(`div`,{style:{color:`var(--text-muted)`,fontSize:`13px`,padding:`24px 0`,textAlign:`center`},children:`No details entered yet. Type findings in edit mode to see live bullet formatting.`}):x.jsx(`div`,{children:s.items.map((e,t)=>x.jsxs(`div`,{className:b.liveBulletItem,children:[x.jsx(`span`,{className:b.liveBulletDot,children:`•`}),x.jsxs(`div`,{style:{flex:1},children:[e.label&&x.jsxs(`strong`,{className:b.liveBulletLabel,children:[e.label,` `]}),x.jsx(`span`,{children:e.content})]})]},e.id||t))}),s.impressionTitle&&x.jsxs(`div`,{className:b.liveImpressionCard,children:[x.jsxs(`div`,{style:{fontWeight:700,fontSize:`13px`,marginBottom:`4px`,color:`var(--text-main)`},children:[s.impressionTitle,`:`]}),s.impressionLines.map((e,t)=>x.jsx(`div`,{style:{fontSize:`12.5px`,color:`var(--text-secondary)`,marginBottom:`2px`},children:e},t))]})]})]}),x.jsxs(`div`,{className:b.fieldGroup,children:[x.jsx(`label`,{className:b.label,children:`Status :`}),x.jsxs(`div`,{style:{display:`flex`,alignItems:`center`,gap:`20px`},children:[x.jsxs(`label`,{style:{display:`flex`,alignItems:`center`,gap:`6px`,fontSize:`14px`,cursor:`pointer`},children:[x.jsx(`input`,{type:`radio`,name:`status`,checked:v.status===`active`,onChange:()=>Y(`status`,`active`)}),` Active`]}),x.jsxs(`label`,{style:{display:`flex`,alignItems:`center`,gap:`6px`,fontSize:`14px`,cursor:`pointer`},children:[x.jsx(`input`,{type:`radio`,name:`status`,checked:v.status===`inactive`,onChange:()=>Y(`status`,`inactive`)}),` Inactive`]})]})]})]})}),x.jsxs(`div`,{className:b.actionBar,children:[x.jsxs(`div`,{className:b.navControls,children:[x.jsx(`button`,{type:`button`,className:b.navBtn,title:`First Record`,disabled:p===0||T,onClick:()=>J(0),children:x.jsx(ne,{size:18})}),x.jsx(`button`,{type:`button`,className:b.navBtn,title:`Previous Record`,disabled:p===0||T,onClick:()=>J(p-1),children:x.jsx(te,{size:18})}),x.jsx(`button`,{type:`button`,className:b.navBtn,title:`Next Record`,disabled:p>=c.length-1||T,onClick:()=>J(p+1),children:x.jsx(U,{size:18})}),x.jsx(`button`,{type:`button`,className:b.navBtn,title:`Last Record`,disabled:p>=c.length-1||T,onClick:()=>J(c.length-1),children:x.jsx(re,{size:18})})]}),x.jsxs(`div`,{className:b.middleActions,children:[x.jsxs(`button`,{type:`button`,className:b.secondaryBtn,onClick:()=>L(!0),title:`Preview Template Print Layout`,children:[x.jsx(k,{size:16}),` Print Preview`]}),x.jsx(`div`,{className:b.checkboxItem,onClick:()=>st(!A),style:{marginLeft:`8px`,marginRight:`16px`},children:A?x.jsx(ce,{size:18,color:`var(--primary)`}):x.jsx(se,{size:18,color:`var(--text-muted)`})}),x.jsxs(`button`,{type:`button`,className:b.secondaryBtn,title:`Particular Search (Binoculars)`,onClick:()=>j(!0),children:[x.jsx(f,{size:16}),` Search`]})]}),x.jsxs(`div`,{className:b.rightActions,children:[x.jsxs(`button`,{type:`button`,className:b.primaryBtn,disabled:O,onClick:Z,children:[x.jsx(ie,{size:16}),` `,T?`Save Template`:`Add`]}),!T&&x.jsxs(`button`,{type:`button`,className:b.secondaryBtn,disabled:O,onClick:r,children:[x.jsx(ae,{size:16}),` Update`]}),!T&&x.jsxs(`button`,{type:`button`,className:b.dangerBtn,disabled:O,onClick:()=>I(!0),children:[x.jsx(oe,{size:16}),` Delete`]}),x.jsxs(`button`,{type:`button`,className:b.secondaryBtn,style:{marginLeft:`8px`},onClick:()=>Q(`/`),children:[x.jsx(n,{size:16}),` Exit`]})]})]}),ct&&x.jsx(`div`,{className:b.modalOverlay,onClick:()=>j(!1),children:x.jsxs(`div`,{className:b.modalContent,onClick:e=>e.stopPropagation(),children:[x.jsxs(`div`,{className:b.modalHeader,children:[x.jsxs(`h3`,{className:b.modalTitle,children:[x.jsx(f,{size:18,color:`var(--primary)`}),` Search Report Templates`]}),x.jsx(`button`,{type:`button`,className:b.modalCloseBtn,onClick:()=>j(!1),children:x.jsx(h,{size:18})})]}),x.jsxs(`div`,{className:b.modalBody,children:[x.jsxs(`div`,{className:b.searchToolbar,children:[x.jsxs(`div`,{className:b.searchBox,children:[x.jsx(f,{size:16,color:`var(--text-muted)`}),x.jsx(`input`,{type:`text`,placeholder:`Search by Template Name, Code, Group Name, or Header...`,value:M,onChange:e=>N(e.target.value),autoFocus:!0}),M&&x.jsx(`button`,{type:`button`,onClick:()=>N(``),style:{background:`none`,border:`none`,cursor:`pointer`,color:`var(--text-muted)`},children:x.jsx(h,{size:14})})]}),x.jsxs(`div`,{className:b.filterRow,children:[x.jsxs(`select`,{className:b.filterSelect,value:P,onChange:e=>lt(e.target.value),children:[x.jsx(`option`,{value:`All`,children:`All Groups`}),C.map(e=>x.jsx(`option`,{value:e,children:e},e))]}),x.jsxs(`select`,{className:b.filterSelect,value:F,onChange:e=>ut(e.target.value),children:[x.jsx(`option`,{value:`All`,children:`All Statuses`}),x.jsx(`option`,{value:`active`,children:`Active Only`}),x.jsx(`option`,{value:`inactive`,children:`Inactive Only`})]}),x.jsxs(`span`,{style:{fontSize:`12px`,color:`var(--text-muted)`,marginLeft:`auto`},children:[`Showing `,$.length,` of `,c.length,` templates`]})]})]}),x.jsx(`div`,{className:b.tableWrapper,children:x.jsxs(`table`,{className:b.modalTable,children:[x.jsx(`thead`,{children:x.jsxs(`tr`,{children:[x.jsx(`th`,{children:`Template Code`}),x.jsx(`th`,{children:`Template Name`}),x.jsx(`th`,{children:`Group Name`}),x.jsx(`th`,{children:`Report Header`}),x.jsx(`th`,{children:`Status`})]})}),x.jsx(`tbody`,{children:$.length===0?x.jsx(`tr`,{children:x.jsx(`td`,{colSpan:5,className:b.emptyState,children:`No report templates match your search criteria.`})}):$.map(e=>x.jsxs(`tr`,{className:`${b.tableRow} ${e.id===v.id?b.tableRowSelected:``}`,onClick:()=>{let t=c.findIndex(t=>t.id===e.id);t!==-1&&J(t),j(!1)},children:[x.jsx(`td`,{style:{fontWeight:600,color:`var(--primary)`},children:e.id}),x.jsx(`td`,{children:x.jsx(`strong`,{children:e.templateName})}),x.jsx(`td`,{children:e.groupName}),x.jsx(`td`,{children:e.reportHeader||`-`}),x.jsx(`td`,{children:e.status===`active`?x.jsx(`span`,{className:b.badgeActive,children:`Active`}):x.jsx(`span`,{className:b.badgeInactive,children:`Inactive`})})]},e.id))})]})})]}),x.jsx(`div`,{className:b.modalFooter,children:x.jsx(`button`,{type:`button`,className:b.secondaryBtn,onClick:()=>j(!1),children:`Close`})})]})}),dt&&x.jsx(`div`,{className:b.modalOverlay,onClick:()=>I(!1),children:x.jsxs(`div`,{className:b.modalContent,style:{maxWidth:`500px`},onClick:e=>e.stopPropagation(),children:[x.jsxs(`div`,{className:b.modalHeader,children:[x.jsxs(`h3`,{className:b.modalTitle,style:{color:`var(--danger)`},children:[x.jsx(e,{size:20}),` Delete or Deactivate Template`]}),x.jsx(`button`,{type:`button`,className:b.modalCloseBtn,onClick:()=>I(!1),children:x.jsx(h,{size:18})})]}),x.jsxs(`div`,{className:b.modalBody,children:[x.jsxs(`p`,{style:{margin:0,fontSize:`14px`,lineHeight:1.5},children:[`You are about to remove template `,x.jsxs(`strong`,{children:[v.templateName,` (`,v.id,`)`]}),`.`]}),x.jsxs(`div`,{style:{backgroundColor:`var(--warning-soft)`,padding:`12px`,borderRadius:`6px`,fontSize:`13px`,color:`var(--text-main)`},children:[x.jsx(`strong`,{children:`Clinical Documentation Integrity:`}),` Deactivation prevents future report selections while preserving patient reports that were generated using this template.`]})]}),x.jsxs(`div`,{className:b.modalFooter,children:[x.jsx(`button`,{type:`button`,className:b.secondaryBtn,onClick:()=>I(!1),children:`Cancel`}),x.jsx(`button`,{type:`button`,className:b.secondaryBtn,style:{borderColor:`var(--danger)`,color:`var(--danger)`},onClick:()=>ln(!1),children:`Deactivate (Safe)`}),x.jsx(`button`,{type:`button`,className:b.dangerBtn,onClick:()=>ln(!0),children:`Delete Permanently`})]})]})}),en&&x.jsx(`div`,{className:b.previewBackdrop,onClick:()=>L(!1),children:x.jsxs(`div`,{className:b.previewContainer,onClick:e=>e.stopPropagation(),children:[x.jsxs(`div`,{className:b.previewToolbar,children:[x.jsxs(`div`,{className:b.previewToolbarLeft,children:[x.jsx(t,{size:18,color:`#60a5fa`}),x.jsx(`span`,{style:{fontWeight:600,fontSize:`13px`},children:`A4 Report Document Preview`}),x.jsx(`span`,{style:{color:`#94a3b8`,fontSize:`12px`},children:`|`}),x.jsxs(`label`,{style:{fontSize:`12px`,color:`#cbd5e1`,display:`flex`,alignItems:`center`,gap:`6px`},children:[x.jsx(ee,{size:14}),` Sample Patient Data:`,x.jsxs(`select`,{className:b.previewPatientSelect,value:z?.id||``,onChange:e=>{let t=R.find(t=>t.id===e.target.value);nn(t||null)},children:[x.jsx(`option`,{value:``,children:`Clinical Verification Default`}),R.map(e=>x.jsxs(`option`,{value:e.id,children:[e.firstName,` `,e.lastName,` (`,e.uhid,`)`]},e.id))]})]})]}),x.jsxs(`div`,{style:{display:`flex`,alignItems:`center`,gap:`8px`},children:[x.jsxs(`button`,{type:`button`,className:b.primaryBtn,onClick:cn,style:{background:`var(--primary)`,height:`34px`,fontSize:`12px`},children:[x.jsx(k,{size:15}),` Print Document (A4)`]}),x.jsxs(`button`,{type:`button`,className:b.secondaryBtn,onClick:()=>L(!1),style:{background:`#334155`,color:`#fff`,borderColor:`#475569`,height:`34px`,fontSize:`12px`},children:[x.jsx(h,{size:15}),` Close Preview`]})]})]}),x.jsxs(`div`,{className:b.previewDocumentSheet,children:[x.jsxs(`div`,{className:b.docDepartmentHeader,children:[x.jsxs(`h2`,{className:b.docDepartmentName,children:[`DEPARTMENT OF `,v.groupName.toUpperCase(),` & DIAGNOSTICS`]}),x.jsxs(`div`,{className:b.docDepartmentSub,children:[i.name,` • `,i.address]})]}),x.jsx(`table`,{className:b.docPatientTable,children:x.jsxs(`tbody`,{children:[x.jsxs(`tr`,{children:[x.jsxs(`td`,{style:{width:`50%`},children:[x.jsx(`span`,{className:b.docInfoLabel,children:`Patient Name:`}),x.jsx(`span`,{className:b.docInfoVal,children:z?`${z.firstName} ${z.middleName?`${z.middleName} `:``}${z.lastName}`.trim():`Sample Patient (Clinical Verification)`})]}),x.jsxs(`td`,{style:{width:`50%`},children:[x.jsx(`span`,{className:b.docInfoLabel,children:`Report Date:`}),x.jsx(`span`,{className:b.docInfoVal,children:new Date().toLocaleDateString(`en-GB`,{day:`2-digit`,month:`short`,year:`numeric`})})]})]}),x.jsxs(`tr`,{children:[x.jsxs(`td`,{children:[x.jsx(`span`,{className:b.docInfoLabel,children:`UHID / ID:`}),x.jsx(`span`,{className:b.docInfoVal,children:z?.uhid||v.id||`UHID-DEMO-01`})]}),x.jsxs(`td`,{children:[x.jsx(`span`,{className:b.docInfoLabel,children:`Age / Gender:`}),x.jsx(`span`,{className:b.docInfoVal,children:z?`${z.age} ${z.ageUnit||`Yrs`} / ${z.sex}`:`42 Yrs / Male`})]})]}),x.jsxs(`tr`,{children:[x.jsxs(`td`,{children:[x.jsx(`span`,{className:b.docInfoLabel,children:`Ref. Doctor:`}),x.jsx(`span`,{className:b.docInfoVal,children:z?.hospitalDoctor||z?.referenceBy||`Dr. S. K. Mehta, MD (Med)`})]}),x.jsxs(`td`,{children:[x.jsx(`span`,{className:b.docInfoLabel,children:`Reporting Unit:`}),x.jsx(`span`,{className:b.docInfoVal,children:v.department||`Radiology & Imaging`})]})]})]})}),x.jsx(`div`,{className:b.docTitleSection,children:x.jsx(`h3`,{className:b.docMainTitle,children:v.reportHeader||v.templateName||`INVESTIGATION REPORT`})}),x.jsx(`div`,{className:b.docSectionHeading,children:`DETAILS OF THE REPORT`}),x.jsx(`div`,{className:b.docBulletsContainer,children:s.items.length===0?x.jsx(`div`,{style:{color:`#64748b`,fontStyle:`italic`,fontSize:`13px`},children:`No template findings or observations recorded.`}):s.items.map((e,t)=>x.jsxs(`div`,{className:b.docBulletItem,children:[x.jsx(`span`,{className:b.docBulletDot,children:`•`}),x.jsxs(`div`,{className:b.docBulletText,children:[e.label&&x.jsxs(`strong`,{className:b.docBulletLabel,children:[e.label,` `]}),x.jsx(`span`,{children:e.content})]})]},e.id||t))}),s.impressionTitle&&x.jsxs(`div`,{className:b.docImpressionBox,children:[x.jsxs(`div`,{className:b.docImpressionTitle,children:[s.impressionTitle,`:`]}),s.impressionLines.map((e,t)=>x.jsx(`div`,{className:b.docImpressionLine,children:e},t))]}),x.jsxs(`div`,{className:b.docSignaturesFooter,children:[x.jsxs(`div`,{className:b.docSigBlock,children:[x.jsx(`div`,{className:b.docSigTitle,children:`Medical Transcriptionist`}),x.jsx(`div`,{className:b.docSigSubtitle,children:`Verified Diagnostic Format`})]}),x.jsxs(`div`,{className:b.docSigBlock,style:{textAlign:`right`},children:[x.jsx(`div`,{className:b.docSigTitle,children:`Consultant Radiologist / Pathologist`}),x.jsx(`div`,{className:b.docSigSubtitle,children:`Authorized Signatory`})]})]})]})]})})]})};export{w as default};