const byId = id => document.getElementById(id);
const editor = byId("editor");
let token, data, dirty = false;
const show = text => { byId("message").textContent = text; };
async function request(input) {
  const response = await fetch("/api/bulletin", {
    method: input ? "PUT" : "GET",
    headers: {Authorization:"Bearer " + token, "Content-Type":"application/json"},
    body:input && JSON.stringify(input),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
  return result;
}
function element(tag, parent, text = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  parent.append(node);
  return node;
}
function field(group, name, label, type, value, attributes = {}) {
  const wrapper = element("label", group, label);
  const choice = Array.isArray(type);
  const input = element(choice ? "select" : type === "textarea" ? type : "input", wrapper);
  if (choice) type.forEach(v => input.add(new Option(v || "Unconfirmed",v)));
  else if (type === "checkbox") {
    wrapper.className = "check";
    input.type = type;
    input.checked = !!value;
  } else if (type !== "textarea") input.type = type;
  if (type === "textarea") wrapper.className = "wide";
  Object.assign(input,{name, value:value ?? "",...attributes});
  return input;
}
function addRow(kind, row = {}) {
  const group = element("fieldset", byId(kind+"-list"));
  group.className = "fields";
  let first;
  if (kind === "hours") {
    first = field(group,"from","Start date","date",row.from,{required:true});
    field(group,"to","End date","date",row.to,{required:true});
    field(group,"days","Applies to",["Daily","Weekdays","Weekends"],row.days || "Daily");
    const closed = field(group,"closed","Closed","checkbox",row.closed);
    const open = field(group,"open","Open","time",row.open,{required:true});
    const half = field(group,"half","Half-day start","time",row.half);
    const close = field(group,"close","Close","time",row.close,{required:true});
    const toggle = () => open.disabled = half.disabled = close.disabled = closed.checked;
    closed.onchange = toggle;
    first.onchange = () => { if (!group.elements.to.value) group.elements.to.value = first.value; };
    toggle();
  } else {
    first = field(group,"title","Event name","text",row.title,{maxLength:100,required:true});
    field(group,"date","Event date","date",row.date,{required:true});
    field(group,"start","Start time","time",row.start);
    field(group,"end","End time","time",row.end);
    field(group,"note","Event details","textarea",row.note,{maxLength:400});
  }
  const remove = element("button",group,kind === "hours" ? "Remove hours" : "Remove event");
  remove.type = "button";
  remove.onclick = () => { group.remove(); changed(); };
  return first;
}
const fields = group => Object.fromEntries([...group.querySelectorAll("input,textarea,select")].map(el => [
  el.name, el.type === "checkbox" ? el.checked : el.type === "number" && el.value !== "" ? el.valueAsNumber : el.value.trim(),
]));
const list = id => [...byId(id).querySelectorAll("fieldset")].map(fields);
function revision() {
  byId("revision").textContent = data.updated
    ? "Last published " + new Date(data.updated).toLocaleString("en-CA",{timeZone:"America/Vancouver"}) + " · Prince George"
    : "No staff updates published yet.";
}
function render(table) {
  revision();
  const {report:r} = data;
  const today = byId("report");
  field(today,"status","Lift status",["","Open","Closed","Delayed"],r.status);
  field(today,"lifts","Lifts running","text",r.lifts,{maxLength:120});
  field(today,"temperature","Temperature (°C)","number",r.temperature,{min:-70,max:60,step:0.1});
  field(today,"snow","Snow depth (cm)","number",r.snow,{min:0,max:1000,step:0.1});
  field(today,"note","Notice for visitors","textarea",r.note,{maxLength:300});
  const prices = byId("prices");
  for (const row of table.rows) {
    const group = element("fieldset", prices);
    group.dataset.label = row.label;
    element("legend",group,row.label);
    for (const [key,label] of [["full","Full day"],["half","Half / night"],["season","Season"]]) {
      field(group,key,label,"number",data.prices[row.label]?.[key],{placeholder:row[key],min:0,max:9999});
    }
  }
  for (const [id,label] of [["rental","Rental per booking"],["lesson","Lesson per booking"]])
    field(byId("extras"),id,label,"number",data.extras[id],{min:0,max:9999,step:0.01});
  for (const [id,label] of [["ski","Ski package"],["board","Snowboard package"],["private","Private lesson"],["group","Group lesson"]])
    field(byId("extras"),id,label+" ($ per booking)","number",data.extras[id],{min:0,max:9999,step:0.01});
  for (const [id,label] of [
    ["family","Who qualifies for one family ticket?"],
    ["ageFive","Ticket policy for five-year-olds"],
    ["instructors","Snow school instructor introductions"],
    ["team","Meet the club team"],
    ["availability","Lesson dates and booking availability"],
    ["scheduleNote","Regular hours and seasonal exceptions"],
  ]) field(byId("extras"),id,label,"textarea",data.extras[id],{maxLength:500});
  data.hours.forEach(row => addRow("hours",row));
  data.events.forEach(row => addRow("events",row));
}
function changed() {
  dirty = true;
  show("Unpublished changes");
}
byId("login").onsubmit = async event => {
  event.preventDefault();
  token = byId("key").value.trim();
  byId("key").value = "";
  try {
    const result = await request();
    data = result.data;
    render(result.table);
    if (result.metrics) {
      const stats = element("section",editor);
      element("h2",stats,"Visitor activity");
      element("p",stats,"Anonymous totals since " + new Date(result.metrics.since).toLocaleString("en-CA",{timeZone:"America/Vancouver"}) + " in Prince George. Sign in again for fresh counts.");
      for (const [name,n] of Object.entries(result.metrics.counts))
        element("div",stats,name.replaceAll("-"," ") + " · " + n);
    }
    byId("login").hidden = true;
    byId("logout").hidden = false;
    editor.hidden = false;
    byId("report").querySelector("select").focus({preventScroll:true});
  } catch (error) {
    token = "";
    byId("error").textContent = error.message;
  }
};
byId("logout").onclick = () => { dirty = false; token = ""; location.replace("/staff"); };
byId("add-hours").onclick = () => { addRow("hours").focus(); changed(); };
byId("add-event").onclick = () => { addRow("events").focus(); changed(); };
editor.oninput = changed;
window.addEventListener("beforeunload", event => {
  if (dirty) { event.preventDefault(); event.returnValue = true; }
});
editor.onsubmit = async event => {
  event.preventDefault();
  const prices = {};
  for (const group of byId("prices").children) {
    const edits = Object.entries(fields(group)).filter(([,v]) => v !== "");
    if (edits.length) prices[group.dataset.label] = Object.fromEntries(edits);
  }
  const input = {updated:data.updated, report:fields(byId("report")), confirmReport:byId("confirm").checked,
    hours:list("hours-list"), events:list("events-list"), prices, extras:fields(byId("extras"))};
  editor.inert = true;
  try {
    data = (await request(input)).data;
    byId("confirm").checked = false;
    dirty = false;
    revision();
    show("Changes saved to the hill feed.");
  } catch (error) { show(error.message); }
  finally { editor.inert = false; }
};
