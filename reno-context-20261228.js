"use strict";
// Public presentation only: elementary rectangle arithmetic and fictional schematic zones.
const $=id=>document.getElementById(id);
let step=1,mode="finish";
const nf=new Intl.NumberFormat("en-US",{maximumFractionDigits:1});
const sf=n=>nf.format(n)+" SF";
const value=id=>Number($(id).value);
const isGood=id=>$(id).value!==""&&$(id).checkValidity();
const allValid=()=>isGood("width")&&isGood("depth")&&(mode!=="access"||(isGood("areaw")&&isGood("areap")));
const labels={rec:"Recreation and storage",guest:"Guest room and recreation",two:"Two bedrooms and recreation"};
function showStep(n){
 if(n>1&&(!isGood("width")||!isGood("depth"))){(!isGood("width")?$("width"):$("depth")).reportValidity();return;}
 if(n===3&&!allValid()){showStep(2);(!isGood("areaw")?$("areaw"):$("areap")).reportValidity();return;}
 step=n;document.querySelectorAll(".step").forEach((x,i)=>x.hidden=i!==step-1);
 document.querySelectorAll("[data-step]").forEach(x=>{const a=Number(x.dataset.step)===step;x.classList.toggle("active",a);if(a)x.setAttribute("aria-current","step");else x.removeAttribute("aria-current")});render();
}
function setMode(m){mode=m;for(const id of ["finish","access"]){$(id).classList.toggle("selected",id===m);$(id).setAttribute("aria-pressed",String(id===m))}$("finishFields").hidden=m!=="finish";$("accessFields").hidden=m!=="access";render()}
const linked=URBNReport.linkedParams();
const layoutEditor=URBNLayout.mount(document.getElementById('layoutEditor'),{"key": "urbn-layout-reno-vnext-"+(linked.get("parcel")?encodeURIComponent((linked.get("county")||"")+":"+linked.get("parcel")):"independent"), "roadmap": ["Field-verified measurements, stairs and mechanical constraints", "Egress and room-dimension screening with cited Aurora residential code", "Address-to-permit checklist and reusable project brief"]});
function render(){
 const valid=allValid();layoutEditor.setSize(valid?value("width"):0,valid?value("depth"):0);const a=valid?value("width")*value("depth"):null,aw=valid?value("areaw")*value("areap"):null;
 $("area").textContent=a===null?"—":sf(a);$("summaryArea").textContent=a===null?"—":sf(a);
 $("dims").textContent=valid?value("width")+" ft × "+value("depth")+" ft":"Enter valid dimensions";
 $("drawingTitle").textContent=mode==="finish"?"Basement finish":"Exterior basement access";
 $("summaryMode").textContent=$("drawingTitle").textContent;
 const prog=$("program").value;
 $("bed").hidden=mode==="access"||prog==="rec";$("bed").textContent=prog==="two"?"BEDROOM 1":"GUEST ROOM";$("bed2").hidden=mode==="access"||prog!=="two";$("bathRoom").hidden=mode==="access"||!$("bath").checked;
 document.querySelector(".room.rec").textContent=mode==="access"?"EXISTING BASEMENT":"RECREATION";document.querySelector(".room.mech").hidden=mode==="access";
 $("well").hidden=mode!=="access";$("well").textContent=valid?value("areaw")+" × "+value("areap")+" ft AREAWAY":"AREAWAY";
 $("planbox").className="planbox "+(mode==="access"?$("wall").value.split(" ")[0].toLowerCase():"");
 $("metricLabel").textContent=mode==="finish"?"Gross rectangular area":"Areaway rectangular footprint";
 $("metricValue").textContent=valid?sf(mode==="finish"?a:aw):"—";
 const review=mode==="finish"?["Existing room, structural and utility locations","Ceiling height, sleeping-room escape openings and ventilation","Permit and inspection requirements"]:["Actual foundation and opening location","Grade, drainage, boundary clearance and utilities","Structural, stair, landing and permit requirements"];
 $("checklist").replaceChildren(...review.map(x=>{const li=document.createElement("li");li.textContent=x;return li}));
 $("brief").disabled=!valid;if($("renoOutcome"))$("renoOutcome").textContent=valid?(mode==="finish"?"You have a "+sf(a)+" conceptual gross basement layout. Review space dimensions, existing structural walls, egress and services.":"Your concept has a "+sf(aw)+" areaway footprint. Verify grade, stair, drainage, foundation and lateral clearance with a qualified professional."):"Enter valid dimensions to establish a conceptual scope.";
}
function download(name,txt){const u=URL.createObjectURL(new Blob([txt],{type:"text/plain;charset=utf-8"}));const a=document.createElement("a");a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000)}
document.querySelectorAll("[data-step],[data-next]").forEach(x=>x.addEventListener("click",()=>showStep(Number(x.dataset.step||x.dataset.next))));
document.querySelectorAll("[data-width]").forEach(x=>x.addEventListener("click",()=>{$("width").value=x.dataset.width;$("depth").value=x.dataset.depth;document.querySelectorAll("[data-width]").forEach(y=>{y.classList.toggle("selected",x===y);y.setAttribute("aria-pressed",String(x===y))});render()}));
$("finish").onclick=()=>setMode("finish");$("access").onclick=()=>setMode("access");
for(const id of ["width","depth","program","bath","areaw","areap","wall"])$(id).addEventListener("input",()=>{if(id==="width"||id==="depth")document.querySelectorAll("[data-width]").forEach(y=>{const match=Number(y.dataset.width)===value("width")&&Number(y.dataset.depth)===value("depth");y.classList.toggle("selected",match);y.setAttribute("aria-pressed",String(match))});render()});
$("brief").onclick=async()=>{if(!allValid())return;const button=$("brief"),status=$("renoPDFStatus"),id=$("renoParcel").value.trim(),zones=layoutEditor.snapshot(),project=$("drawingTitle").textContent,rows=[["Concept dimensions",value("width")+" x "+value("depth")+" ft"],["Gross rectangle",sf(value("width")*value("depth"))],["Project",project],...(mode==="finish"?[["Program",labels[$("program").value]],["Bathroom",$("bath").checked?"Yes":"No"]]:[["Areaway",value("areaw")+" x "+value("areap")+" ft, "+$("wall").value],["Footprint",sf(value("areaw")*value("areap"))]])],review=[...$("checklist").children].map(x=>x.textContent);button.disabled=true;status.textContent="Preparing PDF and refreshing linked GIS…";try{const sections=await URBNReport.linkedSections(id,id===linked.get("parcel")?linked.get("county"):"");URBNReport.download("URBNinfill_Reno_Project_Brief.pdf",{title:"Reno - Project Brief",subtitle:"Conceptual residential renovation study",sections:[{title:"Renovation scope",rows,figure:mode==="access"?{type:"access",w:value("width"),d:value("depth"),aw:value("areaw"),ad:value("areap"),wall:$("wall").value}:null},{title:"Conceptual spaces",figure:URBNReport.planFigure(zones,value("width"),value("depth")),rows:zones.map((z,i)=>[(i+1)+". "+(z.name||"Space "+(i+1)),sf(z.area)+(z.use?" / "+z.use:"")+(z.openings?.length?" / "+z.openings.map(o=>o.type+" "+o.width+" ft on "+o.edge).join("; "):"")])},...sections,{title:"Review before design or permitting",notes:[...review,"Illustrative only. Not a measured plan, construction or permit documentation. Confirm actual conditions and requirements with the AHJ."]},URBNReport.professionalSection("reno",["The concept identifies a preliminary renovation scope. Field-verify the existing structure and utility/egress conditions, then request a design and permit-document proposal."])]});status.textContent="PDF generated. Check your browser downloads.";}catch(e){status.textContent="PDF unavailable: "+e.message;}finally{button.disabled=!allValid();}};
$("feedbackDownload").onclick=()=>{if(!$("feedback").value.trim()){$("feedback").focus();return}download("URBNinfill_Reno_Demo_Feedback.txt","URBNinfill Reno | Public demo feedback\nRole: "+$("role").value+"\nRating: "+$("rating").value+"\nProject: "+mode+"\n\n"+$("feedback").value.trim())};
render();


if(linked.get("parcel")){const p=$("linkedReno");p.hidden=false;p.textContent="Linked property: "+(linked.get("address")||linked.get("parcel"))+" · "+(linked.get("county")||"county not reported")+" County · AHJ: "+(linked.get("city")||"not confirmed")+". Basement dimensions remain illustrative, not derived from lot area.";$("renoParcel").value=linked.get("parcel");$("renoReviewLink").href=URBNReport.serviceURL+"?"+linked.toString()+"&type=basement";$("renoReturn").href="https://yohabebe.github.io/colorado-parcel-intelligence-demo/#"+linked.toString();}
