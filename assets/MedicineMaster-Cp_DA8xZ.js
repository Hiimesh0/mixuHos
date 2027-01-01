import{C as e,M as t,U,et as r,h,i,it as c,k,m,st as l}from"./index-DEbrxMNG.js";import{t as u}from"./chevron-left-hy13L2Ed.js";import{n,t as ee}from"./chevrons-right-DNND-TbP.js";import{t as f}from"./search-M_va_Q5s.js";import{t as te}from"./save-D9JdF0qI.js";import{t as ne}from"./pen-jXA5GYE-.js";import{t as re}from"./trash-BJxXQoLc.js";import{t as ie}from"./circle-alert-CjpRSQXF.js";import{t as ae}from"./circle-check-wQD2MRKO.js";import{t as oe}from"./plus-eNsfxxRF.js";import"./GlobalBottomActionBar-B4r28ven.js";import{t as p}from"./GlobalBottomActionBar-tUuW1EsJ.js";import{o}from"./masterApi-CATWBd59.js";import{t as a}from"./useAutoDismissNotification-DeVoKOVQ.js";import{n as g}from"./useFormKeyboardNavigation-BE6HD7f3.js";var _=l(c(),1);function v(e){let t=window.open(`about:blank`,`_blank`);if(!t){alert(`Please allow popups to open the Medicine Record print preview.`);return}let U=function(e){let t=new Date().toLocaleDateString(`en-GB`,{day:`2-digit`,month:`short`,year:`numeric`});return`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Medicine Record - ${e.brandName}</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 15mm;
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
      background: #f1f5f9;
      color: #1e293b;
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
    .print-btn {
      background: #0284c7;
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
    }
    .print-btn:hover { background: #0369a1; }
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

    .page-sheet {
      width: 210mm;
      min-height: 297mm;
      margin: 20px auto;
      background: #fff;
      padding: 20mm;
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.08);
      position: relative;
    }

    @media print {
      body { background: #fff; }
      .no-print { display: none !important; }
      .page-sheet {
        width: 100%;
        min-height: auto;
        margin: 0;
        padding: 0;
        box-shadow: none;
      }
    }

    /* Hospital Header */
    .hospital-header {
      border-bottom: 2px solid #0284c7;
      padding-bottom: 12px;
      margin-bottom: 20px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }
    .hosp-name {
      font-size: 22px;
      font-weight: 800;
      color: #0f172a;
      letter-spacing: -0.02em;
    }
    .hosp-tag {
      font-size: 11.5px;
      color: #64748b;
      margin-top: 3px;
    }
    .med-meta-badge {
      text-align: right;
      font-size: 12px;
      color: #475569;
    }

    /* Profile Badge */
    .profile-title-bar {
      background: #f0f9ff;
      border: 1px solid #bae6fd;
      border-left: 4px solid #0284c7;
      padding: 12px 16px;
      border-radius: 4px;
      margin-bottom: 22px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .med-hero-name {
      font-size: 20px;
      font-weight: 800;
      color: #0369a1;
    }
    .med-hero-generic {
      font-size: 13.5px;
      font-weight: 600;
      color: #475569;
      margin-top: 2px;
    }
    .med-status-pill {
      background: #dcfce7;
      color: #15803d;
      font-weight: 700;
      padding: 4px 10px;
      border-radius: 12px;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    /* Sections */
    .section-title {
      font-size: 13.5px;
      font-weight: 700;
      color: #0f172a;
      border-bottom: 1px solid #cbd5e1;
      padding-bottom: 4px;
      margin-top: 18px;
      margin-bottom: 12px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      column-gap: 24px;
      row-gap: 8px;
      font-size: 12.5px;
    }
    .info-row {
      display: flex;
    }
    .info-label {
      width: 140px;
      font-weight: 700;
      color: #475569;
      flex-shrink: 0;
    }
    .info-colon {
      margin-right: 8px;
      font-weight: 700;
      color: #64748b;
    }
    .info-val {
      color: #0f172a;
      font-weight: 500;
    }

    /* Footer Sign-off */
    .print-footer {
      position: absolute;
      bottom: 18mm;
      left: 20mm;
      right: 20mm;
      border-top: 1px solid #e2e8f0;
      padding-top: 12px;
      display: flex;
      justify-content: space-between;
      font-size: 11px;
      color: #64748b;
    }
  </style>
</head>
<body>
  <div class="no-print">
    <div style="font-weight: 600;">Medicine Master Formulary Print View</div>
    <div style="display: flex; gap: 8px;">
      <button class="print-btn" onclick="window.print()">Print Document</button>
      <button class="close-btn" onclick="window.close()">Close</button>
    </div>
  </div>

  <div class="page-sheet">
    <header class="hospital-header">
      <div>
        <div class="hosp-name">${i.name}</div>
        <div class="hosp-tag">Hospital Formulary & Pharmacy Master • ${i.address}</div>
      </div>
      <div class="med-meta-badge">
        <div><strong>Date:</strong> ${t}</div>
        <div><strong>Item Code:</strong> ${e.id}</div>
      </div>
    </header>

    <div class="profile-title-bar">
      <div>
        <div class="med-hero-name">${e.brandName}</div>
        <div class="med-hero-generic">${e.genericName} • ${e.strength||``} (${e.dosageForm||`Tablet`})</div>
      </div>
      <div class="med-status-pill">${e.status||`Active`}</div>
    </div>

    <div class="section-title">Clinical & Pharmaceutical Specifications</div>
    <div class="info-grid">
      <div class="info-row">
        <span class="info-label">Brand Name</span>
        <span class="info-colon">:</span>
        <span class="info-val">${e.brandName}</span>
      </div>
      <div class="info-row">
        <span class="info-label">Generic Name</span>
        <span class="info-colon">:</span>
        <span class="info-val">${e.genericName}</span>
      </div>
      <div class="info-row">
        <span class="info-label">Dosage Form</span>
        <span class="info-colon">:</span>
        <span class="info-val">${e.dosageForm||`Tablet`}</span>
      </div>
      <div class="info-row">
        <span class="info-label">Strength</span>
        <span class="info-colon">:</span>
        <span class="info-val">${e.strength||`--`}</span>
      </div>
      <div class="info-row">
        <span class="info-label">Pharmacology Group</span>
        <span class="info-colon">:</span>
        <span class="info-val">${e.medicineGroup||`General Medicine`}</span>
      </div>
      <div class="info-row">
        <span class="info-label">Default Frequency</span>
        <span class="info-colon">:</span>
        <span class="info-val">${e.frequency||`1-0-1 (Twice Daily)`}</span>
      </div>
      <div class="info-row">
        <span class="info-label">For Patient Type</span>
        <span class="info-colon">:</span>
        <span class="info-val">${e.forPatient||`Both (OPD / IPD)`}</span>
      </div>
      <div class="info-row">
        <span class="info-label">Dispensing Unit</span>
        <span class="info-colon">:</span>
        <span class="info-val">${e.unit||`Strip / Box`}</span>
      </div>
    </div>

    <div class="section-title">Manufacturing & Batch Details</div>
    <div class="info-grid">
      <div class="info-row">
        <span class="info-label">Manufacturer</span>
        <span class="info-colon">:</span>
        <span class="info-val">${e.manufacturer||`Standard Pharmaceutical`}</span>
      </div>
      <div class="info-row">
        <span class="info-label">Batch Number</span>
        <span class="info-colon">:</span>
        <span class="info-val">${e.batchNo||`BATCH-2026-X`}</span>
      </div>
      <div class="info-row">
        <span class="info-label">Expiry Date</span>
        <span class="info-colon">:</span>
        <span class="info-val">${e.expiryDate||`2028-12-31`}</span>
      </div>
      <div class="info-row">
        <span class="info-label">Stock Availability</span>
        <span class="info-colon">:</span>
        <span class="info-val">${e.availability||`In Stock`}</span>
      </div>
    </div>

    <div class="section-title">Pricing, Inventory & Tax Structure</div>
    <div class="info-grid">
      <div class="info-row">
        <span class="info-label">Selling MRP</span>
        <span class="info-colon">:</span>
        <span class="info-val" style="font-weight: 700; color: #0284c7;">₹ ${e.sellingPrice===void 0?`120.00`:e.sellingPrice}</span>
      </div>
      <div class="info-row">
        <span class="info-label">Purchase Rate</span>
        <span class="info-colon">:</span>
        <span class="info-val">₹ ${e.purchasePrice===void 0?`85.00`:e.purchasePrice}</span>
      </div>
      <div class="info-row">
        <span class="info-label">Current Stock Qty</span>
        <span class="info-colon">:</span>
        <span class="info-val">${e.stockQty===void 0?`250`:e.stockQty} ${e.unit||`Units`}</span>
      </div>
      <div class="info-row">
        <span class="info-label">Reorder Level</span>
        <span class="info-colon">:</span>
        <span class="info-val">${e.reorderLevel===void 0?`50`:e.reorderLevel}</span>
      </div>
      <div class="info-row">
        <span class="info-label">GST Rate</span>
        <span class="info-colon">:</span>
        <span class="info-val">${e.gst===void 0?`12`:e.gst} %</span>
      </div>
    </div>

    ${e.notes||e.remark1?`
      <div class="section-title">Clinical Notes & Administration Advisory</div>
      <div style="font-size: 12.5px; color: #334155; background: #f8fafc; border: 1px solid #e2e8f0; padding: 10px 14px; border-radius: 4px;">
        ${e.notes||e.remark1||``}
      </div>
    `:``}

    <footer class="print-footer">
      <div>Generated by <strong>Mixu Infosystem EMR</strong> • Medicine Master Record</div>
      <div>Hospital Pharmacy Department Verification</div>
    </footer>
  </div>
</body>
</html>`}(e);t.document.open(),t.document.write(U),t.document.close()}var y={pageContainer:`_pageContainer_18cfz_1`,header:`_header_18cfz_14`,pageTitle:`_pageTitle_18cfz_22`,recordCounter:`_recordCounter_18cfz_29`,mainGrid:`_mainGrid_18cfz_40`,formSection:`_formSection_18cfz_49`,rightSection:`_rightSection_18cfz_60`,largeDisplayBox:`_largeDisplayBox_18cfz_66`,formRow:`_formRow_18cfz_80`,label:`_label_18cfz_86`,input:`_input_18cfz_95`,highlightInput:`_highlightInput_18cfz_113`,shortInput:`_shortInput_18cfz_117`,radioGroup:`_radioGroup_18cfz_121`,radioItem:`_radioItem_18cfz_131`,actionBar:`_actionBar_18cfz_141`,navControls:`_navControls_18cfz_152`,navBtn:`_navBtn_18cfz_157`,rightActions:`_rightActions_18cfz_176`,secondaryBtn:`_secondaryBtn_18cfz_182`,primaryBtn:`_primaryBtn_18cfz_203`,dangerBtn:`_dangerBtn_18cfz_223`,topHeader:`_topHeader_18cfz_254`,fieldGroup:`_fieldGroup_18cfz_256`,fieldGroupHorizontal:`_fieldGroupHorizontal_18cfz_256`,inputWithUnit:`_inputWithUnit_18cfz_256`,select:`_select_18cfz_259`,textarea:`_textarea_18cfz_259`,alertSuccess:`_alertSuccess_18cfz_273`,alertError:`_alertError_18cfz_287`,modalOverlay:`_modalOverlay_18cfz_323`,modalContent:`_modalContent_18cfz_335`,modalHeader:`_modalHeader_18cfz_348`,modalTitle:`_modalTitle_18cfz_357`,modalCloseBtn:`_modalCloseBtn_18cfz_367`,modalBody:`_modalBody_18cfz_384`,modalFooter:`_modalFooter_18cfz_392`,searchToolbar:`_searchToolbar_18cfz_403`,searchBox:`_searchBox_18cfz_409`,filterRow:`_filterRow_18cfz_429`,filterSelect:`_filterSelect_18cfz_436`,tableWrapper:`_tableWrapper_18cfz_447`,modalTable:`_modalTable_18cfz_454`,tableRow:`_tableRow_18cfz_476`,tableRowSelected:`_tableRowSelected_18cfz_485`,badgeActive:`_badgeActive_18cfz_489`,badgeInactive:`_badgeInactive_18cfz_499`,emptyState:`_emptyState_18cfz_509`},b=m(),x={id:``,brandName:``,genericName:``,medicineGroup:`General`,dosageForm:`Tablet`,strength:``,frequency:`1-0-1`,availability:`In Stock`,remark1:``,remark2:``,totalDays:5,notes:``,forPatient:`Both`,unit:`Strip`,manufacturer:``,batchNo:``,expiryDate:``,purchasePrice:0,sellingPrice:0,stockQty:100,reorderLevel:20,gst:12,status:`active`},S=()=>{let c=r(),[m,l]=_.useState([]),[S,C]=_.useState(0),[w,T]=_.useState(x),[E,D]=_.useState(!1),[se,O]=_.useState(!0),[s,A]=_.useState(!1),[j,M]=_.useState(!1),[N,P]=_.useState(``),[F,I]=_.useState(`All`),[L,R]=_.useState(`All`),[z,B]=_.useState(!1),[V,H]=_.useState(!1),{formRef:ce,handleKeyDown:le}=g(),{notification:d,setNotification:W,dismissNotification:G}=a(),K=_.useCallback(async()=>{O(!0);try{let e=(await o.getMedicines()).medicines||[];l(e),e.length>0?(C(0),T(e[0]),D(!1)):(T(x),D(!0))}catch(e){let t=e instanceof Error?e.message:`Failed to connect to medicine storage.`;W({type:`error`,message:t})}finally{O(!1)}},[W]);_.useEffect(()=>{K()},[K]);let q=e=>{e>=0&&e<m.length&&(C(e),T(m[e]),D(!1),G())},J=(e,t)=>{T(U=>({...U,[e]:t}))},Y=()=>!w.brandName||w.brandName.trim().length<2?`Brand Name is required and must be at least 2 characters.`:!w.genericName||w.genericName.trim().length<2?`Generic Name is required.`:w.totalDays!==void 0&&w.totalDays<0?`Total Days cannot be negative.`:w.purchasePrice!==void 0&&w.purchasePrice<0?`Purchase Price cannot be negative.`:w.sellingPrice!==void 0&&w.sellingPrice<0?`Selling Price (MRP) cannot be negative.`:w.stockQty!==void 0&&w.stockQty<0?`Stock Quantity cannot be negative.`:w.reorderLevel!==void 0&&w.reorderLevel<0?`Reorder Level cannot be negative.`:w.gst!==void 0&&(w.gst<0||w.gst>100)?`GST percentage must be between 0% and 100%.`:null,X=async()=>{if(!E){D(!0);let e=`MED-${m.length+1001}`;T({...x,id:e}),W({type:`success`,message:`New medicine form initialized. Fill details and click "Save Medicine" to add to formulary.`});return}let e=Y();if(e)W({type:`error`,message:e});else{A(!0);try{let e=await o.createMedicine(w);W({type:`success`,message:`Medicine ${e.medicine.brandName} added successfully with ID ${e.medicine.id}.`});let t=[...m,e.medicine];l(t),C(t.length-1),T(e.medicine),D(!1)}catch(e){let t=e instanceof Error?e.message:`Failed to add medicine.`;W({type:`error`,message:t})}finally{A(!1)}}},Z=async()=>{if(E){X();return}let e=Y();if(e)W({type:`error`,message:e});else{A(!0);try{let e=await o.updateMedicine(w.id,w);W({type:`success`,message:`Medicine ${e.medicine.brandName} (${e.medicine.id}) updated successfully.`});let t=[...m];t[S]=e.medicine,l(t),T(e.medicine)}catch(e){let t=e instanceof Error?e.message:`Failed to update medicine.`;W({type:`error`,message:t})}finally{A(!1)}}},Q=async e=>{if(w.id){A(!0);try{let t=await o.deleteMedicine(w.id,e);if(W({type:`success`,message:t.message}),B(!1),t.action===`deleted`){let e=m.filter(e=>e.id!==w.id);if(l(e),e.length>0){let t=Math.min(S,e.length-1);C(t),T(e[t])}else T(x),D(!0)}else{let e=[...m];e[S]={...e[S],status:`inactive`},l(e),T(e=>({...e,status:`inactive`}))}}catch(e){let t=e instanceof Error?e.message:`Operation failed.`;W({type:`error`,message:t})}finally{A(!1)}}},ue=_.useMemo(()=>[`MEDICINE ID: ${w.id||`Pending`}`,`BRAND: ${w.brandName||`--`}`,`GENERIC: ${w.genericName||`--`}`,`GROUP: ${w.medicineGroup||`General`}`,`DOSAGE FORM: ${w.dosageForm||`Tablet`} | STRENGTH: ${w.strength||`--`}`,`FREQUENCY: ${w.frequency||`1-0-1`} | DURATION: ${w.totalDays||0} days`,`AVAILABILITY: ${w.availability||`In Stock`} | APPLICABLE FOR: ${w.forPatient||`Both`}`,`PRICE: MRP ₹ ${w.sellingPrice||0} (Purchase: ₹ ${w.purchasePrice||0})`,`CURRENT STOCK: ${w.stockQty||0} ${w.unit||`Units`} (Reorder Level: ${w.reorderLevel||0})`,w.batchNo?`BATCH: ${w.batchNo} | EXPIRY: ${w.expiryDate||`N/A`}`:``,w.remark1?`REMARK 1: ${w.remark1}`:``,w.remark2?`REMARK 2: ${w.remark2}`:``,w.notes?`NOTES: ${w.notes}`:``,`STATUS: ${(w.status||`active`).toUpperCase()}`].filter(Boolean).join(`
`),[w]),de=_.useMemo(()=>{let e=new Set;return m.forEach(t=>{t.medicineGroup&&e.add(t.medicineGroup)}),Array.from(e).sort()},[m]),$=_.useMemo(()=>m.filter(e=>{if(L!==`All`&&e.status!==L||F!==`All`&&e.medicineGroup!==F)return!1;if(N.trim()){let t=N.toLowerCase().trim();if(!(e.brandName.toLowerCase().includes(t)||e.genericName.toLowerCase().includes(t)||e.id.toLowerCase().includes(t)||e.medicineGroup&&e.medicineGroup.toLowerCase().includes(t)||e.dosageForm&&e.dosageForm.toLowerCase().includes(t)||e.batchNo&&e.batchNo.toLowerCase().includes(t)))return!1}return!0}),[m,N,F,L]);return b.jsxs(`div`,{className:`${y.pageContainer} hasBottomActionBar`,children:[b.jsxs(`div`,{className:y.header,children:[b.jsxs(`div`,{style:{display:`flex`,alignItems:`center`,gap:`16px`},children:[b.jsx(`span`,{className:y.recordCounter,children:E?`New Medicine (Total: ${m.length})`:`${m.length>0?S+1:0} of ${m.length}`}),b.jsxs(`span`,{style:{fontSize:`13px`,fontWeight:600,color:`var(--primary)`,background:`var(--primary-soft, #e8f0fe)`,padding:`6px 12px`,borderRadius:`6px`},children:[`ID: `,E?`${w.id||`Pending`}`:w.id||`--`]}),b.jsx(`h1`,{className:y.pageTitle,children:`Medicine Master`})]}),w.status===`inactive`&&!E&&b.jsx(`span`,{className:y.badgeInactive,children:`Record Deactivated / Inactive`})]}),d&&b.jsxs(`div`,{className:d.type===`success`?y.alertSuccess:y.alertError,role:`alert`,children:[b.jsxs(`div`,{style:{display:`flex`,alignItems:`center`,gap:`8px`},children:[d.type===`success`?b.jsx(ae,{size:18}):b.jsx(ie,{size:18}),b.jsx(`span`,{children:d.message})]}),b.jsx(`button`,{type:`button`,onClick:G,style:{background:`none`,border:`none`,cursor:`pointer`,color:`inherit`},"aria-label":`Dismiss notification`,children:b.jsx(h,{size:16})})]}),b.jsxs(`form`,{ref:ce,onKeyDown:le,onSubmit:e=>{e.preventDefault(),E?X():Z()},className:y.mainGrid,children:[b.jsxs(`div`,{className:y.formSection,children:[b.jsxs(`div`,{className:y.formRow,children:[b.jsx(`label`,{className:y.label,children:`Brand Name :`}),b.jsx(`input`,{type:`text`,className:`${y.input} ${y.highlightInput}`,placeholder:`e.g. Paracetamol 650 (Dolo), Augmentin 625 Duo`,value:w.brandName,onChange:e=>J(`brandName`,e.target.value)})]}),b.jsxs(`div`,{className:y.formRow,children:[b.jsx(`label`,{className:y.label,children:`Dosage Form :`}),b.jsxs(`select`,{className:y.input,value:w.dosageForm||`Tablet`,onChange:e=>J(`dosageForm`,e.target.value),children:[b.jsx(`option`,{value:`Tablet`,children:`Tablet`}),b.jsx(`option`,{value:`Capsule`,children:`Capsule`}),b.jsx(`option`,{value:`Syrup`,children:`Syrup`}),b.jsx(`option`,{value:`Injection`,children:`Injection`}),b.jsx(`option`,{value:`Ointment`,children:`Ointment / Gel`}),b.jsx(`option`,{value:`Drops`,children:`Eye/Ear Drops`}),b.jsx(`option`,{value:`Surgical Suture`,children:`Surgical Suture / Consumable`}),b.jsx(`option`,{value:`IV Fluid`,children:`IV Infusion / Fluid`}),b.jsx(`option`,{value:`Inhaler`,children:`Inhaler / Respules`})]}),b.jsx(`label`,{className:y.label,style:{width:`80px`},children:`Strength :`}),b.jsx(`input`,{type:`text`,className:y.input,placeholder:`e.g. 650 mg`,value:w.strength||``,onChange:e=>J(`strength`,e.target.value)})]}),b.jsxs(`div`,{className:y.formRow,children:[b.jsx(`label`,{className:y.label,children:`Frequency :`}),b.jsx(`input`,{type:`text`,className:y.input,placeholder:`e.g. 1-0-1, TDS, SOS`,value:w.frequency||``,onChange:e=>J(`frequency`,e.target.value)}),b.jsx(`label`,{className:y.label,style:{width:`90px`},children:`Availability :`}),b.jsx(`input`,{type:`text`,className:y.input,style:{maxWidth:`120px`},value:w.availability||`In Stock`,onChange:e=>J(`availability`,e.target.value)})]}),b.jsxs(`div`,{className:y.formRow,children:[b.jsx(`label`,{className:y.label,children:`Remark 1 :`}),b.jsx(`input`,{type:`text`,className:y.input,placeholder:`e.g. Take after food`,value:w.remark1||``,onChange:e=>J(`remark1`,e.target.value)})]}),b.jsxs(`div`,{className:y.formRow,children:[b.jsx(`label`,{className:y.label,children:`Remark 2 :`}),b.jsx(`input`,{type:`text`,className:y.input,placeholder:`e.g. Complete full course`,value:w.remark2||``,onChange:e=>J(`remark2`,e.target.value)})]}),b.jsxs(`div`,{className:y.formRow,children:[b.jsx(`label`,{className:y.label,children:`Total Days :`}),b.jsx(`input`,{type:`number`,min:`0`,className:`${y.input} ${y.shortInput}`,value:w.totalDays??0,onChange:e=>J(`totalDays`,parseInt(e.target.value,10)||0)}),b.jsx(`label`,{className:y.label,style:{width:`80px`},children:`For :`}),b.jsxs(`select`,{className:`${y.input} ${y.shortInput}`,value:w.forPatient||`Both`,onChange:e=>J(`forPatient`,e.target.value),children:[b.jsx(`option`,{value:`Both`,children:`Both (OPD & IPD)`}),b.jsx(`option`,{value:`OPD`,children:`OPD Only`}),b.jsx(`option`,{value:`IPD`,children:`IPD Only`}),b.jsx(`option`,{value:`Male`,children:`Male`}),b.jsx(`option`,{value:`Female`,children:`Female`})]})]}),b.jsxs(`div`,{className:y.formRow,children:[b.jsx(`label`,{className:y.label,children:`Notes :`}),b.jsx(`input`,{type:`text`,className:y.input,placeholder:`Clinical precautions or contraindications`,value:w.notes||``,onChange:e=>J(`notes`,e.target.value)})]}),b.jsxs(`div`,{className:y.formRow,children:[b.jsx(`label`,{className:y.label,children:`Pricing (₹) :`}),b.jsx(`input`,{type:`number`,min:`0`,step:`0.01`,className:y.input,placeholder:`MRP / Selling Price`,value:w.sellingPrice??0,onChange:e=>J(`sellingPrice`,parseFloat(e.target.value)||0)}),b.jsx(`label`,{className:y.label,style:{width:`80px`},children:`Stock Qty :`}),b.jsx(`input`,{type:`number`,min:`0`,className:y.input,placeholder:`Units`,value:w.stockQty??0,onChange:e=>J(`stockQty`,parseInt(e.target.value,10)||0)})]}),b.jsxs(`div`,{className:y.formRow,children:[b.jsx(`label`,{className:y.label,children:`Status :`}),b.jsxs(`div`,{className:y.radioGroup,children:[b.jsxs(`label`,{className:y.radioItem,children:[b.jsx(`input`,{type:`radio`,name:`status`,checked:w.status===`active`,onChange:()=>J(`status`,`active`)}),` `,`Active`]}),b.jsxs(`label`,{className:y.radioItem,children:[b.jsx(`input`,{type:`radio`,name:`status`,checked:w.status===`inactive`,onChange:()=>J(`status`,`inactive`)}),` `,`Inactive`]})]})]})]}),b.jsxs(`div`,{className:y.rightSection,children:[b.jsxs(`div`,{className:y.formRow,children:[b.jsx(`label`,{className:y.label,style:{width:`120px`},children:`Medicine Group :`}),b.jsx(`input`,{type:`text`,className:y.input,placeholder:`e.g. Antibiotics, Analgesics`,value:w.medicineGroup||``,onChange:e=>J(`medicineGroup`,e.target.value)})]}),b.jsxs(`div`,{className:y.formRow,children:[b.jsx(`label`,{className:y.label,style:{width:`120px`},children:`Generic Name :`}),b.jsx(`input`,{type:`text`,className:y.input,placeholder:`Chemical / Active Ingredient`,value:w.genericName,onChange:e=>J(`genericName`,e.target.value)})]}),b.jsxs(`div`,{className:y.formRow,children:[b.jsx(`label`,{className:y.label,style:{width:`120px`},children:`Manufacturer :`}),b.jsx(`input`,{type:`text`,className:y.input,placeholder:`Pharma Company`,value:w.manufacturer||``,onChange:e=>J(`manufacturer`,e.target.value)})]}),b.jsxs(`div`,{className:y.formRow,children:[b.jsx(`label`,{className:y.label,style:{width:`120px`},children:`Batch / Expiry :`}),b.jsx(`input`,{type:`text`,className:y.input,placeholder:`Batch No`,style:{maxWidth:`120px`},value:w.batchNo||``,onChange:e=>J(`batchNo`,e.target.value)}),b.jsx(`input`,{type:`date`,className:y.input,value:w.expiryDate||``,onChange:e=>J(`expiryDate`,e.target.value)})]}),b.jsx(`textarea`,{className:y.largeDisplayBox,readOnly:!0,value:ue,title:`Formulary Overview`})]})]}),b.jsxs(`div`,{className:y.actionBar,children:[b.jsxs(`div`,{className:y.navControls,children:[b.jsx(`button`,{type:`button`,className:y.navBtn,title:`First Record`,disabled:S===0||E,onClick:()=>q(0),children:b.jsx(n,{size:20})}),b.jsx(`button`,{type:`button`,className:y.navBtn,title:`Previous Record`,disabled:S===0||E,onClick:()=>q(S-1),children:b.jsx(u,{size:20})}),b.jsx(`button`,{type:`button`,className:y.navBtn,title:`Next Record`,disabled:S>=m.length-1||E,onClick:()=>q(S+1),children:b.jsx(U,{size:20})}),b.jsx(`button`,{type:`button`,className:y.navBtn,title:`Last Record`,disabled:S>=m.length-1||E,onClick:()=>q(m.length-1),children:b.jsx(ee,{size:20})})]}),b.jsxs(`div`,{className:y.rightActions,children:[b.jsxs(`button`,{type:`button`,className:y.secondaryBtn,onClick:()=>M(!0),children:[b.jsx(f,{size:18}),` Particular Search`]}),b.jsxs(`button`,{type:`button`,className:y.secondaryBtn,onClick:()=>v(w),children:[b.jsx(k,{size:18}),` Print`]}),b.jsxs(`button`,{type:`button`,className:y.primaryBtn,disabled:s,onClick:X,children:[b.jsx(te,{size:18}),` `,E?`Save Medicine`:`Add New`]}),!E&&b.jsxs(`button`,{type:`button`,className:y.secondaryBtn,disabled:s,onClick:Z,children:[b.jsx(ne,{size:18}),` Update`]}),!E&&b.jsxs(`button`,{type:`button`,className:y.dangerBtn,disabled:s,onClick:()=>B(!0),children:[b.jsx(re,{size:18}),` Delete / Deactivate`]}),b.jsxs(`button`,{type:`button`,className:y.secondaryBtn,style:{marginLeft:`16px`},onClick:()=>c(`/`),children:[b.jsx(t,{size:18}),` Exit`]})]})]}),j&&b.jsx(`div`,{className:y.modalOverlay,onClick:()=>M(!1),children:b.jsxs(`div`,{className:y.modalContent,onClick:e=>e.stopPropagation(),children:[b.jsxs(`div`,{className:y.modalHeader,children:[b.jsxs(`h3`,{className:y.modalTitle,children:[b.jsx(f,{size:18,color:`var(--primary)`}),` Particular Search — Medicine Formulary`]}),b.jsx(`button`,{type:`button`,className:y.modalCloseBtn,onClick:()=>M(!1),children:b.jsx(h,{size:18})})]}),b.jsxs(`div`,{className:y.modalBody,children:[b.jsxs(`div`,{className:y.searchToolbar,children:[b.jsxs(`div`,{className:y.searchBox,children:[b.jsx(f,{size:16,color:`var(--text-muted)`}),b.jsx(`input`,{type:`text`,placeholder:`Instant search by Brand Name, Generic Name, Medicine Code, or Group...`,value:N,onChange:e=>P(e.target.value),autoFocus:!0}),N&&b.jsx(`button`,{type:`button`,onClick:()=>P(``),style:{background:`none`,border:`none`,cursor:`pointer`,color:`var(--text-muted)`},children:b.jsx(h,{size:14})})]}),b.jsxs(`div`,{className:y.filterRow,children:[b.jsxs(`select`,{className:y.filterSelect,value:F,onChange:e=>I(e.target.value),children:[b.jsx(`option`,{value:`All`,children:`All Groups`}),de.map(e=>b.jsx(`option`,{value:e,children:e},e))]}),b.jsxs(`select`,{className:y.filterSelect,value:L,onChange:e=>R(e.target.value),children:[b.jsx(`option`,{value:`All`,children:`All Statuses`}),b.jsx(`option`,{value:`active`,children:`Active Only`}),b.jsx(`option`,{value:`inactive`,children:`Inactive Only`})]}),b.jsxs(`span`,{style:{fontSize:`12px`,color:`var(--text-muted)`,marginLeft:`auto`},children:[`Showing `,$.length,` of `,m.length,` medicines`]})]})]}),b.jsx(`div`,{className:y.tableWrapper,children:b.jsxs(`table`,{className:y.modalTable,children:[b.jsx(`thead`,{children:b.jsxs(`tr`,{children:[b.jsx(`th`,{children:`Code`}),b.jsx(`th`,{children:`Brand Name`}),b.jsx(`th`,{children:`Generic Name`}),b.jsx(`th`,{children:`Group`}),b.jsx(`th`,{children:`Dosage`}),b.jsx(`th`,{children:`MRP`}),b.jsx(`th`,{children:`Stock`}),b.jsx(`th`,{children:`Status`})]})}),b.jsx(`tbody`,{children:$.length===0?b.jsx(`tr`,{children:b.jsx(`td`,{colSpan:8,className:y.emptyState,children:`No medicines found matching the search criteria.`})}):$.map(e=>b.jsxs(`tr`,{className:`${y.tableRow} ${e.id===w.id?y.tableRowSelected:``}`,onClick:()=>{let t=m.findIndex(t=>t.id===e.id);t!==-1&&q(t),M(!1)},children:[b.jsx(`td`,{style:{fontWeight:600,color:`var(--primary)`},children:e.id}),b.jsx(`td`,{children:b.jsx(`strong`,{children:e.brandName})}),b.jsx(`td`,{children:e.genericName}),b.jsx(`td`,{children:e.medicineGroup||`-`}),b.jsxs(`td`,{children:[e.dosageForm,` `,e.strength]}),b.jsxs(`td`,{children:[`₹ `,e.sellingPrice||0]}),b.jsx(`td`,{children:e.stockQty||0}),b.jsx(`td`,{children:e.status===`active`?b.jsx(`span`,{className:y.badgeActive,children:`Active`}):b.jsx(`span`,{className:y.badgeInactive,children:`Inactive`})})]},e.id))})]})})]}),b.jsx(`div`,{className:y.modalFooter,children:b.jsx(`button`,{type:`button`,className:y.secondaryBtn,onClick:()=>M(!1),children:`Close`})})]})}),z&&b.jsx(`div`,{className:y.modalOverlay,onClick:()=>B(!1),children:b.jsxs(`div`,{className:y.modalContent,style:{maxWidth:`500px`},onClick:e=>e.stopPropagation(),children:[b.jsxs(`div`,{className:y.modalHeader,children:[b.jsxs(`h3`,{className:y.modalTitle,style:{color:`var(--danger)`},children:[b.jsx(e,{size:20}),` Delete or Deactivate Medicine`]}),b.jsx(`button`,{type:`button`,className:y.modalCloseBtn,onClick:()=>B(!1),children:b.jsx(h,{size:18})})]}),b.jsxs(`div`,{className:y.modalBody,children:[b.jsxs(`p`,{style:{margin:0,fontSize:`14px`,lineHeight:1.5},children:[`You are about to remove `,b.jsxs(`strong`,{children:[w.brandName,` (`,w.id,`)`]}),`.`]}),b.jsxs(`div`,{style:{backgroundColor:`var(--warning-soft)`,padding:`12px`,borderRadius:`6px`,fontSize:`13px`,color:`var(--text-main)`},children:[b.jsx(`strong`,{children:`Pharmacy & Clinical Safeguard:`}),` Deactivation preserves past prescription records, patient charts, and pharmacy audit trails while disabling this drug from new prescriptions.`]})]}),b.jsxs(`div`,{className:y.modalFooter,children:[b.jsx(`button`,{type:`button`,className:y.secondaryBtn,onClick:()=>B(!1),children:`Cancel`}),b.jsx(`button`,{type:`button`,className:y.secondaryBtn,style:{borderColor:`var(--danger)`,color:`var(--danger)`},onClick:()=>Q(!1),children:`Deactivate (Safe)`}),b.jsx(`button`,{type:`button`,className:y.dangerBtn,onClick:()=>Q(!0),children:`Delete Permanently`})]})]})}),V&&b.jsx(`div`,{className:y.modalOverlay,onClick:()=>H(!1),children:b.jsxs(`div`,{className:y.modalContent,style:{maxWidth:`600px`},onClick:e=>e.stopPropagation(),children:[b.jsxs(`div`,{className:y.modalHeader,children:[b.jsxs(`h3`,{className:y.modalTitle,children:[b.jsx(k,{size:18}),` Medicine Formulary Record — `,i.name]}),b.jsx(`button`,{type:`button`,className:y.modalCloseBtn,onClick:()=>H(!1),children:b.jsx(h,{size:18})})]}),b.jsx(`div`,{className:y.modalBody,children:b.jsxs(`div`,{style:{border:`2px solid var(--border)`,padding:`20px`,borderRadius:`8px`,background:`var(--surface)`},children:[b.jsxs(`div`,{style:{textAlign:`center`,borderBottom:`1px solid var(--border)`,paddingBottom:`10px`,marginBottom:`14px`},children:[b.jsxs(`h3`,{style:{margin:0,color:`var(--primary)`,fontSize:`18px`},children:[i.name,` — PHARMACY FORMULARY`]}),b.jsx(`p`,{style:{margin:`2px 0 0 0`,color:`var(--text-muted)`,fontSize:`12px`},children:i.address})]}),b.jsxs(`div`,{style:{display:`grid`,gridTemplateColumns:`1fr 1fr`,gap:`10px`,fontSize:`13px`},children:[b.jsxs(`div`,{children:[b.jsx(`strong`,{children:`Drug Code:`}),` `,w.id]}),b.jsxs(`div`,{children:[b.jsx(`strong`,{children:`Dosage Form:`}),` `,w.dosageForm]}),b.jsxs(`div`,{children:[b.jsx(`strong`,{children:`Brand Name:`}),` `,w.brandName]}),b.jsxs(`div`,{children:[b.jsx(`strong`,{children:`Strength:`}),` `,w.strength||`-`]}),b.jsxs(`div`,{style:{gridColumn:`span 2`},children:[b.jsx(`strong`,{children:`Generic Name:`}),` `,w.genericName]}),b.jsxs(`div`,{children:[b.jsx(`strong`,{children:`Therapeutic Group:`}),` `,w.medicineGroup||`-`]}),b.jsxs(`div`,{children:[b.jsx(`strong`,{children:`Standard Frequency:`}),` `,w.frequency]}),b.jsxs(`div`,{children:[b.jsx(`strong`,{children:`Selling Price (MRP):`}),` ₹ `,w.sellingPrice||0]}),b.jsxs(`div`,{children:[b.jsx(`strong`,{children:`Stock Balance:`}),` `,w.stockQty,` `,w.unit]}),b.jsxs(`div`,{children:[b.jsx(`strong`,{children:`Manufacturer:`}),` `,w.manufacturer||`-`]}),b.jsxs(`div`,{children:[b.jsx(`strong`,{children:`Batch / Expiry:`}),` `,w.batchNo||`-`,` / `,w.expiryDate||`N/A`]}),b.jsxs(`div`,{style:{gridColumn:`span 2`},children:[b.jsx(`strong`,{children:`Instructions:`}),` `,w.remark1||`-`]})]})]})}),b.jsxs(`div`,{className:y.modalFooter,children:[b.jsx(`button`,{type:`button`,className:y.secondaryBtn,onClick:()=>H(!1),children:`Close`}),b.jsxs(`button`,{type:`button`,className:y.primaryBtn,onClick:()=>window.print(),children:[b.jsx(k,{size:16}),` Print Record`]})]})]})}),b.jsx(p,{onSave:E?X:Z,saveLabel:s?`Saving...`:E?`Save Medicine`:`Update Medicine`,isSaving:s,isDirty:E&&!!w.brandName,dirtyMessage:`New Entry Unsaved`,onEdit:E?void 0:Z,editLabel:`Update Medicine`,onPrint:()=>v(w),printLabel:`Print Formulary`,onDelete:E?void 0:()=>B(!0),deleteLabel:`Delete / Deactivate`,onCancel:E&&m.length>0?()=>{D(!1),T(m[S]||x)}:void 0,cancelLabel:`Cancel Add`,statusMessage:w.brandName?`${w.brandName} (${w.id||`New`}) | ${w.genericName}`:`Pharmacy Formulary Master`,extraActions:E?null:b.jsxs(`button`,{type:`button`,className:y.secondaryBtn,onClick:()=>{T(x),D(!0)},style:{display:`inline-flex`,alignItems:`center`,gap:`6px`,padding:`8px 14px`},children:[b.jsx(oe,{size:15}),` Add New`]})})]})};export{S as default};