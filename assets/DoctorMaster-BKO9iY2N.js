import{C as e,M as t,U,et as r,h,i,it as o,k,m,st as l}from"./index-DEbrxMNG.js";import{t as ee}from"./chevron-left-hy13L2Ed.js";import{n as te,t as ne}from"./chevrons-right-DNND-TbP.js";import{t as u}from"./search-M_va_Q5s.js";import{t as d}from"./save-D9JdF0qI.js";import{t as re}from"./pen-jXA5GYE-.js";import{t as f}from"./square-check-big-FBYDHTbq.js";import{t as p}from"./square-NHQk_N8h.js";import{t as ie}from"./trash-BJxXQoLc.js";import{t as ae}from"./circle-alert-CjpRSQXF.js";import{t as c}from"./circle-check-wQD2MRKO.js";import{t as oe}from"./plus-eNsfxxRF.js";import"./GlobalBottomActionBar-B4r28ven.js";import{t as se}from"./GlobalBottomActionBar-tUuW1EsJ.js";import{i as a}from"./masterApi-CATWBd59.js";import{t as g}from"./useAutoDismissNotification-DeVoKOVQ.js";import{n as ce}from"./useFormKeyboardNavigation-BE6HD7f3.js";import{t as _}from"./doctorUtils-CVwNhBrP.js";var v=l(o(),1),y={pageContainer:`_pageContainer_1d9rj_1`,header:`_header_1d9rj_14`,pageTitle:`_pageTitle_1d9rj_22`,headerLeft:`_headerLeft_1d9rj_29`,recordCounter:`_recordCounter_1d9rj_35`,idBadge:`_idBadge_1d9rj_45`,formContainer:`_formContainer_1d9rj_56`,section:`_section_1d9rj_64`,sectionTitle:`_sectionTitle_1d9rj_74`,row:`_row_1d9rj_84`,col:`_col_1d9rj_91`,fieldGroup:`_fieldGroup_1d9rj_99`,fieldGroupVertical:`_fieldGroupVertical_1d9rj_105`,label:`_label_1d9rj_112`,input:`_input_1d9rj_126`,helperText:`_helperText_1d9rj_144`,checkboxItem:`_checkboxItem_1d9rj_151`,radioGroup:`_radioGroup_1d9rj_161`,radioLabel:`_radioLabel_1d9rj_172`,actionBar:`_actionBar_1d9rj_183`,navControls:`_navControls_1d9rj_194`,navBtn:`_navBtn_1d9rj_199`,middleActions:`_middleActions_1d9rj_218`,printBtn:`_printBtn_1d9rj_224`,rightActions:`_rightActions_1d9rj_244`,secondaryBtn:`_secondaryBtn_1d9rj_250`,primaryBtn:`_primaryBtn_1d9rj_271`,formCard:`_formCard_1d9rj_300`,mainSection:`_mainSection_1d9rj_300`,topHeader:`_topHeader_1d9rj_301`,headerRight:`_headerRight_1d9rj_302`,titleArea:`_titleArea_1d9rj_302`,headerActions:`_headerActions_1d9rj_302`,fieldGroupHorizontal:`_fieldGroupHorizontal_1d9rj_304`,formRow:`_formRow_1d9rj_304`,inputWithUnit:`_inputWithUnit_1d9rj_304`,select:`_select_1d9rj_306`,textarea:`_textarea_1d9rj_306`,alertSuccess:`_alertSuccess_1d9rj_321`,alertError:`_alertError_1d9rj_335`,dangerBtn:`_dangerBtn_1d9rj_349`,modalOverlay:`_modalOverlay_1d9rj_371`,modalContent:`_modalContent_1d9rj_383`,modalHeader:`_modalHeader_1d9rj_396`,modalTitle:`_modalTitle_1d9rj_405`,modalCloseBtn:`_modalCloseBtn_1d9rj_415`,modalBody:`_modalBody_1d9rj_432`,modalFooter:`_modalFooter_1d9rj_440`,searchToolbar:`_searchToolbar_1d9rj_451`,searchBox:`_searchBox_1d9rj_457`,filterRow:`_filterRow_1d9rj_477`,filterSelect:`_filterSelect_1d9rj_484`,tableWrapper:`_tableWrapper_1d9rj_495`,modalTable:`_modalTable_1d9rj_502`,tableRow:`_tableRow_1d9rj_524`,tableRowSelected:`_tableRowSelected_1d9rj_533`,badgeActive:`_badgeActive_1d9rj_537`,badgeInactive:`_badgeInactive_1d9rj_547`,emptyState:`_emptyState_1d9rj_557`},b=m(),x={id:``,drHosRef:`Hospital Doctor`,drType:`Consultant Physician`,title:`Dr.`,drName:``,degree:``,speciality:``,department:``,drRegNo:``,hospitalName:!0,birthDate:``,wedding:``,panNo:``,adharNo:``,mobileNo:``,phNoR:``,email:``,consultationFee:500,followupFee:300,clinicName:``,address:``,area:``,city:`SURAT`,pin:``,state:`GUJARAT`,country:`INDIA`,clinicPhNo:``,status:`active`},S=()=>{let o=r(),[m,l]=v.useState([]),[S,C]=v.useState(0),[w,T]=v.useState(x),[E,D]=v.useState(!1),[le,O]=v.useState(!0),[s,A]=v.useState(!1),[j,ue]=v.useState(!1),{formRef:M,handleKeyDown:de}=ce(),[et,N]=v.useState(!1),[P,F]=v.useState(``),[I,L]=v.useState(`All`),[R,z]=v.useState(`All`),[B,V]=v.useState(!1),[tt,H]=v.useState(!1),{notification:n,setNotification:W,dismissNotification:G}=g(),K=v.useCallback(async()=>{O(!0);try{let e=(await a.getDoctors()).doctors||[];l(e),e.length>0?(C(0),T(e[0]),D(!1)):(T(x),D(!0))}catch(e){let t=e instanceof Error?e.message:`Failed to connect to doctors storage.`;W({type:`error`,message:t})}finally{O(!1)}},[W]);v.useEffect(()=>{K()},[K]);let q=e=>{e>=0&&e<m.length&&(C(e),T(m[e]),D(!1),G())},J=(e,t)=>{T(U=>({...U,[e]:t}))},Y=()=>{if(!w.drName||w.drName.trim().length<2)return`Doctor Name is required and must be at least 2 characters.`;if(!w.mobileNo||!w.mobileNo.trim())return`Mobile Number is required.`;let e=w.mobileNo.replace(/[^0-9]/g,``);return e.length<10||e.length>15?`Please provide a valid 10-15 digit mobile number.`:w.email&&w.email.trim()&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(w.email.trim())?`Please enter a valid email address.`:w.consultationFee!==void 0&&w.consultationFee<0?`Consultation Fee cannot be negative.`:w.followupFee!==void 0&&w.followupFee<0?`Follow-up Fee cannot be negative.`:null},X=async()=>{if(!E){D(!0);let e=`DR-${m.length+101}`;T({...x,id:e}),W({type:`success`,message:`New doctor form initialized. Fill details and click "Save Doctor" to record.`});return}let e=Y();if(e)W({type:`error`,message:e});else{A(!0);try{let e=await a.createDoctor(w);W({type:`success`,message:`Doctor ${e.doctor.drName} created successfully with ID ${e.doctor.id}.`});let t=[...m,e.doctor];l(t),C(t.length-1),T(e.doctor),D(!1)}catch(e){let t=e instanceof Error?e.message:`Failed to save doctor.`;W({type:`error`,message:t})}finally{A(!1)}}},Z=async()=>{if(E){X();return}let e=Y();if(e)W({type:`error`,message:e});else{A(!0);try{let e=await a.updateDoctor(w.id,w);W({type:`success`,message:`Doctor ${e.doctor.drName} (${e.doctor.id}) updated successfully.`});let t=[...m];t[S]=e.doctor,l(t),T(e.doctor)}catch(e){let t=e instanceof Error?e.message:`Failed to update doctor.`;W({type:`error`,message:t})}finally{A(!1)}}},Q=async e=>{if(w.id){A(!0);try{let t=await a.deleteDoctor(w.id,e);if(W({type:`success`,message:t.message}),V(!1),t.action===`deleted`){let e=m.filter(e=>e.id!==w.id);if(l(e),e.length>0){let t=Math.min(S,e.length-1);C(t),T(e[t])}else T(x),D(!0)}else{let e=[...m];e[S]={...e[S],status:`inactive`},l(e),T(e=>({...e,status:`inactive`}))}}catch(e){let t=e instanceof Error?e.message:`Operation failed.`;W({type:`error`,message:t})}finally{A(!1)}}},nt=v.useMemo(()=>{let e=new Set;return m.forEach(t=>{t.speciality&&e.add(t.speciality)}),Array.from(e).sort()},[m]),$=v.useMemo(()=>m.filter(e=>{if(R!==`All`&&e.status!==R||I!==`All`&&e.speciality!==I)return!1;if(P.trim()){let t=P.toLowerCase().trim();if(!(_(e.title,e.drName).toLowerCase().includes(t)||e.id.toLowerCase().includes(t)||e.drRegNo&&e.drRegNo.toLowerCase().includes(t)||e.mobileNo.includes(t)||e.speciality&&e.speciality.toLowerCase().includes(t)||e.department&&e.department.toLowerCase().includes(t)))return!1}return!0}),[m,P,I,R]);return b.jsxs(`div`,{className:`${y.pageContainer} hasBottomActionBar`,children:[b.jsxs(`div`,{className:y.header,children:[b.jsxs(`div`,{className:y.headerLeft,children:[b.jsx(`span`,{className:y.recordCounter,children:E?`New Record (Total: ${m.length})`:`${m.length>0?S+1:0} of ${m.length}`}),b.jsxs(`span`,{className:y.idBadge,children:[`Dr ID: `,E?`${w.id||`Pending`}`:w.id||`--`]}),b.jsx(`h1`,{className:y.pageTitle,children:`Doctor Master`})]}),w.status===`inactive`&&!E&&b.jsx(`span`,{className:y.badgeInactive,children:`Record Deactivated / Inactive`})]}),n&&b.jsxs(`div`,{className:n.type===`success`?y.alertSuccess:y.alertError,role:`alert`,children:[b.jsxs(`div`,{style:{display:`flex`,alignItems:`center`,gap:`8px`},children:[n.type===`success`?b.jsx(c,{size:18}):b.jsx(ae,{size:18}),b.jsx(`span`,{children:n.message})]}),b.jsx(`button`,{type:`button`,onClick:G,style:{background:`none`,border:`none`,cursor:`pointer`,color:`inherit`},"aria-label":`Dismiss notification`,children:b.jsx(h,{size:16})})]}),b.jsxs(`form`,{ref:M,onKeyDown:de,onSubmit:e=>{e.preventDefault(),E?X():Z()},className:y.formContainer,children:[b.jsxs(`div`,{className:y.section,children:[b.jsx(`h2`,{className:y.sectionTitle,children:`General Information`}),b.jsxs(`div`,{className:y.row,children:[b.jsxs(`div`,{className:y.fieldGroup,style:{flex:1.5},children:[b.jsx(`label`,{className:y.label,children:`Dr Hos/Ref :`}),b.jsxs(`select`,{className:y.input,style:{backgroundColor:`var(--primary)`,color:`white`,borderColor:`var(--primary)`,fontWeight:600},value:w.drHosRef,onChange:e=>J(`drHosRef`,e.target.value),children:[b.jsx(`option`,{value:`Hospital Doctor`,children:`Hospital Doctor`}),b.jsx(`option`,{value:`Reference Doctor`,children:`Reference Doctor`}),b.jsx(`option`,{value:`Both`,children:`Both`})]})]}),b.jsxs(`div`,{className:y.fieldGroup,style:{flex:1.5},children:[b.jsx(`label`,{className:y.label,children:`Dr Type :`}),b.jsxs(`select`,{className:y.input,value:w.drType,onChange:e=>J(`drType`,e.target.value),children:[b.jsx(`option`,{value:`Consultant Physician`,children:`Consultant Physician`}),b.jsx(`option`,{value:`Consultant Surgeon`,children:`Consultant Surgeon`}),b.jsx(`option`,{value:`Cardiologist`,children:`Cardiologist`}),b.jsx(`option`,{value:`Pediatrician`,children:`Pediatrician`}),b.jsx(`option`,{value:`Radiologist`,children:`Radiologist`}),b.jsx(`option`,{value:`Reference Doctor`,children:`Reference Doctor`}),b.jsx(`option`,{value:`Gynecologist`,children:`Gynecologist`}),b.jsx(`option`,{value:`General Practitioner`,children:`General Practitioner`}),b.jsx(`option`,{value:`Resident Doctor`,children:`Resident Doctor`}),b.jsx(`option`,{value:`Visiting Doctor`,children:`Visiting Doctor`})]})]}),b.jsx(`div`,{className:y.fieldGroup,style:{flex:1,justifyContent:`flex-end`},children:b.jsxs(`div`,{className:y.radioGroup,children:[b.jsxs(`label`,{className:y.radioLabel,children:[b.jsx(`input`,{type:`radio`,name:`status`,checked:w.status===`active`,onChange:()=>J(`status`,`active`)}),` `,`Active`]}),b.jsxs(`label`,{className:y.radioLabel,children:[b.jsx(`input`,{type:`radio`,name:`status`,checked:w.status===`inactive`,onChange:()=>J(`status`,`inactive`)}),` `,`Inactive`]})]})})]}),b.jsxs(`div`,{className:y.row,style:{alignItems:`flex-start`},children:[b.jsx(`div`,{className:y.col,style:{flex:2},children:b.jsxs(`div`,{style:{display:`flex`,flexDirection:`column`,gap:`4px`},children:[b.jsxs(`div`,{className:y.fieldGroup,children:[b.jsx(`label`,{className:y.label,children:`Dr.Name :`}),b.jsxs(`select`,{className:y.input,style:{flex:`0 0 80px`},value:w.title,onChange:e=>J(`title`,e.target.value),children:[b.jsx(`option`,{value:`Dr.`,children:`Dr.`}),b.jsx(`option`,{value:`Mr.`,children:`Mr.`}),b.jsx(`option`,{value:`Mrs.`,children:`Mrs.`}),b.jsx(`option`,{value:`Ms.`,children:`Ms.`})]}),b.jsx(`input`,{type:`text`,className:y.input,placeholder:`First Middle Last`,value:w.drName,onChange:e=>J(`drName`,e.target.value)})]}),b.jsx(`div`,{className:y.helperText,children:`Format : first middle last - degree`})]})}),b.jsx(`div`,{className:y.col,style:{flex:1.2,justifyContent:`center`,paddingTop:`10px`},children:b.jsxs(`div`,{className:y.checkboxItem,onClick:()=>J(`hospitalName`,!w.hospitalName),children:[w.hospitalName?b.jsx(f,{size:16,color:`var(--primary)`}):b.jsx(p,{size:16,color:`var(--text-muted)`}),b.jsx(`span`,{style:{color:w.hospitalName?`var(--text-main)`:`var(--text-muted)`},children:`Hospital Name`})]})}),b.jsx(`div`,{className:y.col,style:{flex:1.5},children:b.jsxs(`div`,{className:y.fieldGroup,children:[b.jsx(`label`,{className:y.label,children:`Degree :`}),b.jsx(`input`,{type:`text`,className:y.input,placeholder:`e.g. MBBS, MD, MS`,value:w.degree||``,onChange:e=>J(`degree`,e.target.value)})]})})]}),b.jsxs(`div`,{className:y.row,children:[b.jsxs(`div`,{className:y.fieldGroup,style:{flex:1.2},children:[b.jsx(`label`,{className:y.label,children:`Speciality :`}),b.jsx(`input`,{type:`text`,className:y.input,placeholder:`e.g. Cardiology, Surgery`,value:w.speciality||``,onChange:e=>J(`speciality`,e.target.value)})]}),b.jsxs(`div`,{className:y.fieldGroup,style:{flex:1.2},children:[b.jsx(`label`,{className:y.label,children:`Department :`}),b.jsx(`input`,{type:`text`,className:y.input,placeholder:`e.g. Medicine, OPD, Surgery`,value:w.department||``,onChange:e=>J(`department`,e.target.value)})]}),b.jsxs(`div`,{className:y.fieldGroup,style:{flex:1},children:[b.jsx(`label`,{className:y.label,children:`Dr. Reg No :`}),b.jsx(`input`,{type:`text`,className:y.input,placeholder:`Medical Council Reg`,value:w.drRegNo||``,onChange:e=>J(`drRegNo`,e.target.value)})]})]}),b.jsxs(`div`,{className:y.row,children:[b.jsxs(`div`,{className:y.fieldGroup,style:{flex:1},children:[b.jsx(`label`,{className:y.label,children:`Birth Date :`}),b.jsx(`input`,{type:`date`,className:y.input,max:`2099-12-31`,value:w.birthDate||``,onChange:e=>J(`birthDate`,e.target.value)})]}),b.jsxs(`div`,{className:y.fieldGroup,style:{flex:1},children:[b.jsx(`label`,{className:y.label,children:`Wedding :`}),b.jsx(`input`,{type:`text`,className:y.input,placeholder:`e.g. 24-Dec`,value:w.wedding||``,onChange:e=>J(`wedding`,e.target.value)})]}),b.jsxs(`div`,{className:y.fieldGroup,style:{flex:1},children:[b.jsx(`label`,{className:y.label,children:`PanNo :`}),b.jsx(`input`,{type:`text`,className:y.input,placeholder:`PAN Number`,value:w.panNo||``,onChange:e=>J(`panNo`,e.target.value.toUpperCase())})]}),b.jsxs(`div`,{className:y.fieldGroup,style:{flex:1},children:[b.jsx(`label`,{className:y.label,style:{width:`80px`},children:`Adhar No :`}),b.jsx(`input`,{type:`text`,className:y.input,placeholder:`Aadhaar Card No`,value:w.adharNo||``,onChange:e=>J(`adharNo`,e.target.value)})]})]}),b.jsxs(`div`,{className:y.row,children:[b.jsxs(`div`,{className:y.fieldGroup,style:{flex:1},children:[b.jsx(`label`,{className:y.label,children:`Mobile No. :`}),b.jsx(`input`,{type:`tel`,className:y.input,placeholder:`10-digit mobile`,value:w.mobileNo,onChange:e=>J(`mobileNo`,e.target.value)})]}),b.jsxs(`div`,{className:y.fieldGroup,style:{flex:1},children:[b.jsx(`label`,{className:y.label,children:`Ph.No.(R) :`}),b.jsx(`input`,{type:`text`,className:y.input,placeholder:`Residence Phone`,value:w.phNoR||``,onChange:e=>J(`phNoR`,e.target.value)})]}),b.jsxs(`div`,{className:y.fieldGroup,style:{flex:1.5},children:[b.jsx(`label`,{className:y.label,children:`E-Mail :`}),b.jsx(`input`,{type:`email`,className:y.input,placeholder:`doctor@hospital.com`,value:w.email||``,onChange:e=>J(`email`,e.target.value)})]})]}),b.jsxs(`div`,{className:y.row,children:[b.jsxs(`div`,{className:y.fieldGroup,style:{flex:1},children:[b.jsx(`label`,{className:y.label,children:`Consultation Fee :`}),b.jsx(`input`,{type:`number`,min:`0`,className:y.input,placeholder:`₹ 500`,value:w.consultationFee??``,onChange:e=>J(`consultationFee`,parseFloat(e.target.value)||0)})]}),b.jsxs(`div`,{className:y.fieldGroup,style:{flex:1},children:[b.jsx(`label`,{className:y.label,children:`Follow-up Fee :`}),b.jsx(`input`,{type:`number`,min:`0`,className:y.input,placeholder:`₹ 300`,value:w.followupFee??``,onChange:e=>J(`followupFee`,parseFloat(e.target.value)||0)})]}),b.jsx(`div`,{style:{flex:1.5}})]})]}),b.jsxs(`div`,{className:y.section,children:[b.jsx(`h2`,{className:y.sectionTitle,children:`Clinic Detail`}),b.jsx(`div`,{className:y.row,children:b.jsxs(`div`,{className:y.fieldGroup,style:{flex:1},children:[b.jsx(`label`,{className:y.label,children:`Clinic Name :`}),b.jsx(`input`,{type:`text`,className:y.input,placeholder:`Clinic / Hospital Branch Name`,value:w.clinicName||``,onChange:e=>J(`clinicName`,e.target.value)})]})}),b.jsx(`div`,{className:y.row,children:b.jsxs(`div`,{className:y.fieldGroup,style:{flex:1},children:[b.jsx(`label`,{className:y.label,children:`Address :`}),b.jsx(`input`,{type:`text`,className:y.input,placeholder:`Street Address, Building, Landmark`,value:w.address||``,onChange:e=>J(`address`,e.target.value)})]})}),b.jsxs(`div`,{className:y.row,children:[b.jsxs(`div`,{className:y.fieldGroup,style:{flex:1},children:[b.jsx(`label`,{className:y.label,children:`Area :`}),b.jsx(`input`,{type:`text`,className:y.input,placeholder:`Area / Locality`,value:w.area||``,onChange:e=>J(`area`,e.target.value)})]}),b.jsxs(`div`,{className:y.fieldGroup,style:{flex:1},children:[b.jsx(`label`,{className:y.label,children:`City :`}),b.jsx(`input`,{type:`text`,className:y.input,value:w.city||`SURAT`,onChange:e=>J(`city`,e.target.value)})]}),b.jsxs(`div`,{className:y.fieldGroup,style:{flex:1},children:[b.jsx(`label`,{className:y.label,children:`Pin :`}),b.jsx(`input`,{type:`text`,className:y.input,placeholder:`PIN Code`,value:w.pin||``,onChange:e=>J(`pin`,e.target.value)})]})]}),b.jsxs(`div`,{className:y.row,children:[b.jsxs(`div`,{className:y.fieldGroup,style:{flex:1},children:[b.jsx(`label`,{className:y.label,children:`State :`}),b.jsx(`input`,{type:`text`,className:y.input,value:w.state||`GUJARAT`,onChange:e=>J(`state`,e.target.value)})]}),b.jsxs(`div`,{className:y.fieldGroup,style:{flex:1},children:[b.jsx(`label`,{className:y.label,children:`Country :`}),b.jsx(`input`,{type:`text`,className:y.input,value:w.country||`INDIA`,onChange:e=>J(`country`,e.target.value)})]}),b.jsxs(`div`,{className:y.fieldGroup,style:{flex:1},children:[b.jsx(`label`,{className:y.label,children:`Clinic Ph.No. :`}),b.jsx(`input`,{type:`text`,className:y.input,placeholder:`Clinic Phone / Landline`,value:w.clinicPhNo||``,onChange:e=>J(`clinicPhNo`,e.target.value)})]})]})]})]}),b.jsxs(`div`,{className:y.actionBar,children:[b.jsxs(`div`,{className:y.navControls,children:[b.jsx(`button`,{type:`button`,className:y.navBtn,title:`First Record`,disabled:S===0||E,onClick:()=>q(0),children:b.jsx(te,{size:20})}),b.jsx(`button`,{type:`button`,className:y.navBtn,title:`Previous Record`,disabled:S===0||E,onClick:()=>q(S-1),children:b.jsx(ee,{size:20})}),b.jsx(`button`,{type:`button`,className:y.navBtn,title:`Next Record`,disabled:S>=m.length-1||E,onClick:()=>q(S+1),children:b.jsx(U,{size:20})}),b.jsx(`button`,{type:`button`,className:y.navBtn,title:`Last Record`,disabled:S>=m.length-1||E,onClick:()=>q(m.length-1),children:b.jsx(ne,{size:20})})]}),b.jsxs(`div`,{className:y.middleActions,children:[b.jsxs(`div`,{className:y.printBtn,onClick:()=>{ue(!j),function(e){let t=window.open(`about:blank`,`_blank`);if(!t){alert(`Please allow popups to open the Doctor Profile print preview.`);return}let U=function(e){let t=`${e.title?`${e.title} `:``}${e.drName}`,U=new Date().toLocaleDateString(`en-GB`,{day:`2-digit`,month:`short`,year:`numeric`}),r=[e.address,e.area,e.city,e.state,e.pin].filter(Boolean).join(`, `)||`Not specified`;return`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Doctor Profile - ${t}</title>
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
      background: #0d9488;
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
    .print-btn:hover { background: #0f766e; }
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
      border-bottom: 2px solid #0d9488;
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
    .doc-meta-badge {
      text-align: right;
      font-size: 12px;
      color: #475569;
    }

    /* Profile Badge */
    .profile-title-bar {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-left: 4px solid #0d9488;
      padding: 12px 16px;
      border-radius: 4px;
      margin-bottom: 22px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .dr-hero-name {
      font-size: 19px;
      font-weight: 800;
      color: #0f172a;
    }
    .dr-hero-degree {
      font-size: 13px;
      font-weight: 600;
      color: #0d9488;
      margin-top: 2px;
    }
    .dr-status-pill {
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
    <div style="font-weight: 600;">Doctor Master Profile Print View</div>
    <div style="display: flex; gap: 8px;">
      <button class="print-btn" onclick="window.print()">Print Document</button>
      <button class="close-btn" onclick="window.close()">Close</button>
    </div>
  </div>

  <div class="page-sheet">
    <header class="hospital-header">
      <div>
        <div class="hosp-name">${i.name}</div>
        <div class="hosp-tag">${i.address} | Phone: ${i.phone}</div>
      </div>
      <div class="doc-meta-badge">
        <div><strong>Date:</strong> ${U}</div>
        <div><strong>Doctor ID:</strong> ${e.id}</div>
      </div>
    </header>

    <div class="profile-title-bar">
      <div>
        <div class="dr-hero-name">${t}</div>
        <div class="dr-hero-degree">${e.degree||`Medical Practitioner`} • ${e.speciality||`General Medicine`}</div>
      </div>
      <div class="dr-status-pill">${e.status||`Active`}</div>
    </div>

    <div class="section-title">Professional Credentials & Affiliation</div>
    <div class="info-grid">
      <div class="info-row">
        <span class="info-label">Doctor Type / Role</span>
        <span class="info-colon">:</span>
        <span class="info-val">${e.drHosRef||`Hospital Doctor`} (${e.drType||`Full Time`})</span>
      </div>
      <div class="info-row">
        <span class="info-label">Speciality</span>
        <span class="info-colon">:</span>
        <span class="info-val">${e.speciality||`--`}</span>
      </div>
      <div class="info-row">
        <span class="info-label">Medical Reg. No</span>
        <span class="info-colon">:</span>
        <span class="info-val">${e.drRegNo||`Pending Verification`}</span>
      </div>
      <div class="info-row">
        <span class="info-label">Department</span>
        <span class="info-colon">:</span>
        <span class="info-val">${e.department||`--`}</span>
      </div>
    </div>

    <div class="section-title">Contact & Communication</div>
    <div class="info-grid">
      <div class="info-row">
        <span class="info-label">Mobile Number</span>
        <span class="info-colon">:</span>
        <span class="info-val">${e.mobileNo||`--`}</span>
      </div>
      <div class="info-row">
        <span class="info-label">Email Address</span>
        <span class="info-colon">:</span>
        <span class="info-val">${e.email||`--`}</span>
      </div>
      <div class="info-row">
        <span class="info-label">Residence Phone</span>
        <span class="info-colon">:</span>
        <span class="info-val">${e.phNoR||`--`}</span>
      </div>
      <div class="info-row">
        <span class="info-label">Clinic Phone</span>
        <span class="info-colon">:</span>
        <span class="info-val">${e.clinicPhNo||`--`}</span>
      </div>
    </div>

    <div class="section-title">Clinic & Practice Location</div>
    <div class="info-grid">
      <div class="info-row" style="grid-column: span 2;">
        <span class="info-label">Clinic / Hospital Name</span>
        <span class="info-colon">:</span>
        <span class="info-val">${e.clinicName||i.name}</span>
      </div>
      <div class="info-row" style="grid-column: span 2;">
        <span class="info-label">Practice Address</span>
        <span class="info-colon">:</span>
        <span class="info-val">${r}</span>
      </div>
    </div>

    <div class="section-title">Consultation & Financial Schedule</div>
    <div class="info-grid">
      <div class="info-row">
        <span class="info-label">Consultation Fee</span>
        <span class="info-colon">:</span>
        <span class="info-val">₹ ${e.consultationFee===void 0?`500`:e.consultationFee}</span>
      </div>
      <div class="info-row">
        <span class="info-label">Follow-up Fee</span>
        <span class="info-colon">:</span>
        <span class="info-val">₹ ${e.followupFee===void 0?`300`:e.followupFee}</span>
      </div>
      <div class="info-row">
        <span class="info-label">PAN Number</span>
        <span class="info-colon">:</span>
        <span class="info-val">${e.panNo||`--`}</span>
      </div>
      <div class="info-row">
        <span class="info-label">Aadhar Number</span>
        <span class="info-colon">:</span>
        <span class="info-val">${e.adharNo||`--`}</span>
      </div>
    </div>

    <footer class="print-footer">
      <div>Generated by <strong>Mixu Infosystem EMR</strong> • Doctor Master Record</div>
      <div>Authorized Medical Administration</div>
    </footer>
  </div>
</body>
</html>`}(e);t.document.open(),t.document.write(U),t.document.close()}(w)},children:[j?b.jsx(f,{size:18,color:`var(--primary)`}):b.jsx(p,{size:18}),b.jsx(`span`,{children:`Print Profile`})]}),b.jsxs(`button`,{type:`button`,className:y.secondaryBtn,onClick:()=>N(!0),style:{marginLeft:`16px`},children:[b.jsx(u,{size:18}),` Particular Search`]})]}),b.jsxs(`div`,{className:y.rightActions,children:[b.jsxs(`button`,{type:`button`,className:y.primaryBtn,disabled:s,onClick:X,children:[b.jsx(d,{size:18}),` `,E?`Save Doctor`:`Add New`]}),!E&&b.jsxs(`button`,{type:`button`,className:y.secondaryBtn,disabled:s,onClick:Z,children:[b.jsx(re,{size:18}),` Update`]}),!E&&b.jsxs(`button`,{type:`button`,className:y.dangerBtn,disabled:s,onClick:()=>V(!0),children:[b.jsx(ie,{size:18}),` Delete / Deactivate`]}),b.jsxs(`button`,{type:`button`,className:y.secondaryBtn,style:{marginLeft:`16px`},onClick:()=>o(`/`),children:[b.jsx(t,{size:18}),` Exit`]})]})]}),et&&b.jsx(`div`,{className:y.modalOverlay,onClick:()=>N(!1),children:b.jsxs(`div`,{className:y.modalContent,onClick:e=>e.stopPropagation(),children:[b.jsxs(`div`,{className:y.modalHeader,children:[b.jsxs(`h3`,{className:y.modalTitle,children:[b.jsx(u,{size:18,color:`var(--primary)`}),` Particular Search — Doctor Directory`]}),b.jsx(`button`,{type:`button`,className:y.modalCloseBtn,onClick:()=>N(!1),children:b.jsx(h,{size:18})})]}),b.jsxs(`div`,{className:y.modalBody,children:[b.jsxs(`div`,{className:y.searchToolbar,children:[b.jsxs(`div`,{className:y.searchBox,children:[b.jsx(u,{size:16,color:`var(--text-muted)`}),b.jsx(`input`,{type:`text`,placeholder:`Instant search by Doctor Name, ID, Reg No, Mobile, or Speciality...`,value:P,onChange:e=>F(e.target.value),autoFocus:!0}),P&&b.jsx(`button`,{type:`button`,onClick:()=>F(``),style:{background:`none`,border:`none`,cursor:`pointer`,color:`var(--text-muted)`},children:b.jsx(h,{size:14})})]}),b.jsxs(`div`,{className:y.filterRow,children:[b.jsxs(`select`,{className:y.filterSelect,value:I,onChange:e=>L(e.target.value),children:[b.jsx(`option`,{value:`All`,children:`All Specialities`}),nt.map(e=>b.jsx(`option`,{value:e,children:e},e))]}),b.jsxs(`select`,{className:y.filterSelect,value:R,onChange:e=>z(e.target.value),children:[b.jsx(`option`,{value:`All`,children:`All Statuses`}),b.jsx(`option`,{value:`active`,children:`Active Only`}),b.jsx(`option`,{value:`inactive`,children:`Inactive Only`})]}),b.jsxs(`span`,{style:{fontSize:`12px`,color:`var(--text-muted)`,marginLeft:`auto`},children:[`Showing `,$.length,` of `,m.length,` doctors`]})]})]}),b.jsx(`div`,{className:y.tableWrapper,children:b.jsxs(`table`,{className:y.modalTable,children:[b.jsx(`thead`,{children:b.jsxs(`tr`,{children:[b.jsx(`th`,{children:`Doctor ID`}),b.jsx(`th`,{children:`Doctor Name`}),b.jsx(`th`,{children:`Speciality`}),b.jsx(`th`,{children:`Department`}),b.jsx(`th`,{children:`Mobile`}),b.jsx(`th`,{children:`Status`})]})}),b.jsx(`tbody`,{children:$.length===0?b.jsx(`tr`,{children:b.jsx(`td`,{colSpan:6,className:y.emptyState,children:`No doctors found matching the search criteria.`})}):$.map(e=>b.jsxs(`tr`,{className:`${y.tableRow} ${e.id===w.id?y.tableRowSelected:``}`,onClick:()=>{let t=m.findIndex(t=>t.id===e.id);t!==-1&&q(t),N(!1)},children:[b.jsx(`td`,{style:{fontWeight:600,color:`var(--primary)`},children:e.id}),b.jsxs(`td`,{children:[b.jsx(`strong`,{children:_(e.title,e.drName)}),e.degree&&b.jsxs(`span`,{style:{color:`var(--text-muted)`,fontSize:`12px`,marginLeft:`6px`},children:[`(`,e.degree,`)`]})]}),b.jsx(`td`,{children:e.speciality||`-`}),b.jsx(`td`,{children:e.department||`-`}),b.jsx(`td`,{children:e.mobileNo}),b.jsx(`td`,{children:e.status===`active`?b.jsx(`span`,{className:y.badgeActive,children:`Active`}):b.jsx(`span`,{className:y.badgeInactive,children:`Inactive`})})]},e.id))})]})})]}),b.jsx(`div`,{className:y.modalFooter,children:b.jsx(`button`,{type:`button`,className:y.secondaryBtn,onClick:()=>N(!1),children:`Close`})})]})}),B&&b.jsx(`div`,{className:y.modalOverlay,onClick:()=>V(!1),children:b.jsxs(`div`,{className:y.modalContent,style:{maxWidth:`500px`},onClick:e=>e.stopPropagation(),children:[b.jsxs(`div`,{className:y.modalHeader,children:[b.jsxs(`h3`,{className:y.modalTitle,style:{color:`var(--danger)`},children:[b.jsx(e,{size:20}),` Delete or Deactivate Doctor`]}),b.jsx(`button`,{type:`button`,className:y.modalCloseBtn,onClick:()=>V(!1),children:b.jsx(h,{size:18})})]}),b.jsxs(`div`,{className:y.modalBody,children:[b.jsxs(`p`,{style:{margin:0,fontSize:`14px`,lineHeight:1.5},children:[`You are about to remove `,b.jsxs(`strong`,{children:[_(w.title,w.drName),` (`,w.id,`)`]}),`.`]}),b.jsxs(`div`,{style:{backgroundColor:`var(--warning-soft)`,padding:`12px`,borderRadius:`6px`,fontSize:`13px`,color:`var(--text-main)`},children:[b.jsx(`strong`,{children:`Healthcare Best Practice:`}),` We recommend `,b.jsx(`em`,{children:`Deactivating`}),` the doctor instead of permanent deletion. This preserves historical patient registrations, prescriptions, and billing receipts while preventing future selections.`]})]}),b.jsxs(`div`,{className:y.modalFooter,children:[b.jsx(`button`,{type:`button`,className:y.secondaryBtn,onClick:()=>V(!1),children:`Cancel`}),b.jsx(`button`,{type:`button`,className:y.secondaryBtn,style:{borderColor:`var(--danger)`,color:`var(--danger)`},onClick:()=>Q(!1),children:`Deactivate (Safe)`}),b.jsx(`button`,{type:`button`,className:y.dangerBtn,onClick:()=>Q(!0),children:`Delete Permanently`})]})]})}),tt&&b.jsx(`div`,{className:y.modalOverlay,onClick:()=>H(!1),children:b.jsxs(`div`,{className:y.modalContent,style:{maxWidth:`650px`},onClick:e=>e.stopPropagation(),children:[b.jsxs(`div`,{className:y.modalHeader,children:[b.jsxs(`h3`,{className:y.modalTitle,children:[b.jsx(k,{size:18}),` Doctor Profile Preview — `,i.name]}),b.jsx(`button`,{type:`button`,className:y.modalCloseBtn,onClick:()=>H(!1),children:b.jsx(h,{size:18})})]}),b.jsx(`div`,{className:y.modalBody,id:`doctor-print-area`,children:b.jsxs(`div`,{style:{border:`2px solid var(--border)`,padding:`24px`,borderRadius:`8px`,background:`var(--surface)`},children:[b.jsxs(`div`,{style:{textAlign:`center`,borderBottom:`1px solid var(--border)`,paddingBottom:`12px`,marginBottom:`16px`},children:[b.jsx(`h2`,{style:{margin:0,color:`var(--primary)`,fontSize:`20px`},children:i.name}),b.jsx(`p`,{style:{margin:`4px 0 0 0`,color:`var(--text-muted)`,fontSize:`12px`},children:i.address}),b.jsxs(`p`,{style:{margin:`2px 0 0 0`,color:`var(--text-muted)`,fontSize:`12px`},children:[`Phone: `,i.phone,` | Email: `,i.email]})]}),b.jsxs(`div`,{style:{display:`grid`,gridTemplateColumns:`1fr 1fr`,gap:`12px`,fontSize:`13px`},children:[b.jsxs(`div`,{children:[b.jsx(`strong`,{children:`Doctor ID:`}),` `,w.id]}),b.jsxs(`div`,{children:[b.jsx(`strong`,{children:`Doctor Type:`}),` `,w.drType]}),b.jsxs(`div`,{children:[b.jsx(`strong`,{children:`Full Name:`}),` `,_(w.title,w.drName)]}),b.jsxs(`div`,{children:[b.jsx(`strong`,{children:`Degree:`}),` `,w.degree||`-`]}),b.jsxs(`div`,{children:[b.jsx(`strong`,{children:`Speciality:`}),` `,w.speciality||`-`]}),b.jsxs(`div`,{children:[b.jsx(`strong`,{children:`Department:`}),` `,w.department||`-`]}),b.jsxs(`div`,{children:[b.jsx(`strong`,{children:`Medical Reg No:`}),` `,w.drRegNo||`-`]}),b.jsxs(`div`,{children:[b.jsx(`strong`,{children:`Status:`}),` `,w.status.toUpperCase()]}),b.jsxs(`div`,{children:[b.jsx(`strong`,{children:`Mobile:`}),` `,w.mobileNo]}),b.jsxs(`div`,{children:[b.jsx(`strong`,{children:`Email:`}),` `,w.email||`-`]}),b.jsxs(`div`,{children:[b.jsx(`strong`,{children:`Consultation Fee:`}),` ₹ `,w.consultationFee||0]}),b.jsxs(`div`,{children:[b.jsx(`strong`,{children:`Follow-up Fee:`}),` ₹ `,w.followupFee||0]}),b.jsxs(`div`,{style:{gridColumn:`span 2`},children:[b.jsx(`strong`,{children:`Clinic / Branch:`}),` `,w.clinicName||`-`]}),b.jsxs(`div`,{style:{gridColumn:`span 2`},children:[b.jsx(`strong`,{children:`Clinic Address:`}),` `,w.address||`-`,`, `,w.city,` - `,w.pin]})]})]})}),b.jsxs(`div`,{className:y.modalFooter,children:[b.jsx(`button`,{type:`button`,className:y.secondaryBtn,onClick:()=>H(!1),children:`Close`}),b.jsxs(`button`,{type:`button`,className:y.primaryBtn,onClick:()=>window.print(),children:[b.jsx(k,{size:16}),` Print Document`]})]})]})}),b.jsx(se,{onSave:E?X:Z,saveLabel:s?`Saving...`:E?`Save Doctor`:`Update Doctor`,isSaving:s,isDirty:E&&!!w.drName,dirtyMessage:`New Entry Unsaved`,onEdit:E?void 0:Z,editLabel:`Update Doctor`,onPrint:()=>H(!0),printLabel:`Print Profile`,onDelete:E?void 0:()=>V(!0),deleteLabel:`Delete / Deactivate`,onCancel:E&&m.length>0?()=>{D(!1),T(m[S]||x)}:void 0,cancelLabel:`Cancel Add`,statusMessage:w.drName?`Dr. ${w.drName} (${w.id||`New`}) | ${w.speciality||`General`}`:`Doctor Master Directory`,extraActions:E?null:b.jsxs(`button`,{type:`button`,className:y.secondaryBtn,onClick:()=>{T(x),D(!0)},style:{display:`inline-flex`,alignItems:`center`,gap:`6px`,padding:`8px 14px`},children:[b.jsx(oe,{size:15}),` Add New`]})})]})};export{S as default};