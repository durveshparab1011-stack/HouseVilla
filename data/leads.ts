import {
  CallOutcome,
  CallVerification,
  CallWhatsAppEvent,
  Lead,
  LeadSource,
  LeadTemperature,
  PipelineStage,
  WhatsAppStatus,
} from "./types";
import { daysAgo, daysFromNow, hoursAgo, minsAgo } from "./org";

const LEAD_NAMES = [
  "Aarav Sharma", "Priya Nair", "Rohan Kulkarni", "Meera Patel", "Siddharth Iyer",
  "Ananya Deshpande", "Vikramaditya Joshi", "Kavita Menon", "Rajesh Sawant", "Neha Gokhale",
  "Aditya Chavan", "Sonal Verma", "Pranav Malhotra", "Divya Bhatia", "Nikhil Shetty",
  "Rituja Pawar", "Kunal Bhosale", "Shreya Hegde", "Harshad Kamat", "Tanvi Nadkarni",
  "Omkar Rane", "Pooja Bane", "Varun Oak", "Aditi Phadke", "Sameer Gupte",
  "Manasi Sathe", "Gaurav Gokarn", "Nandini Rao", "Sandeep Chitre", "Bhavna Kothari",
  "Yashwant More", "Pallavi Apte", "Chinmay Dixit", "Swati Karve", "Tejaswini Mane",
  "Abhishek Shinde", "Mrunal Tendulkar", "Kedar Gadgil", "Rashmi Patwardhan", "Vivek Dalvi",
  "Snehal Kulkarni", "Milind Ranade", "Archana Limaye", "Saurabh Pradhan", "Madhuri Gogate",
  "Nitin Shirodkar", "Vaishali Salvi", "Amol Dandekar", "Supriya Kadam", "Devendra Jadhav",
  "Shweta Kale", "Prashant Naik", "Aishwarya Modak", "Hemant Puranik", "Komal Vaidya",
  "Raghavendra Pai", "Deepali Tambe", "Aniruddha Deo", "Chaitrali Joshi", "Suyash Paranjape",
  "Gauri Chitale", "Mahesh Fadnavis", "Sheetal Gokhale", "Tushar Kulkarni", "Nivedita Phanse",
  "Ajinkya Deshmukh", "Rohini Ketkar", "Shantanu Athavale", "Vidya Mhatre", "Sagar Tawde",
  "Ketaki Patankar", "Mayuresh Wagle", "Pranjal Kher", "Ashwin Bapat", "Sonali Bhave",
  "Mandar Nerurkar", "Radhika Athalye", "Uday Sabnis", "Pournima Thakur", "Kshitij Soman",
];

const SOURCES: LeadSource[] = [
  "website", "99acres", "Magicbricks", "Meta ad", "WhatsApp", "walk-in", "referral", "call",
];

const AREAS_BY_BRANCH: Record<string, string[]> = {
  "BR-MUM": ["Powai", "Andheri West", "Bandra West", "Goregaon East", "Juhu"],
  "BR-NM": ["Kharghar", "Vashi", "Ghodbunder Road", "Hiranandani Estate", "Nerul"],
  "BR-PUN": ["Wakad", "Baner", "Kharadi", "Gangapur Road", "Koregaon Park"],
};

const TELECALLERS_BY_BRANCH: Record<string, string[]> = {
  "BR-MUM": ["EMP-01", "EMP-02"],
  "BR-NM": ["EMP-03"],
  "BR-PUN": ["EMP-04"],
};

const PROPS_BY_BRANCH: Record<string, string[]> = {
  "BR-MUM": ["PR-101", "PR-102", "PR-103", "PR-104", "PR-112"],
  "BR-NM": ["PR-105", "PR-106", "PR-107", "PR-108", "PR-116"],
  "BR-PUN": ["PR-109", "PR-110", "PR-111", "PR-121", "PR-123"],
};

const STAGES: PipelineStage[] = [
  "Enquiry",
  "Enquiry",
  "Qualified",
  "Qualified",
  "Visit",
  "Visit",
  "Offer",
  "Negotiation",
  "Booking",
  "Brokerage received",
  "Lost",
];

export const LEADS: Lead[] = LEAD_NAMES.map((name, i) => {
  const id = `LD-${1001 + i}`;
  const branchId = i < 32 ? "BR-MUM" : i < 58 ? "BR-NM" : "BR-PUN";
  const source = SOURCES[i % SOURCES.length];
  const stage = STAGES[i % STAGES.length];
  const temperature: LeadTemperature =
    i % 4 === 0 ? "Hot" : i % 3 === 0 ? "Cold" : "Warm";
  const tcPool = TELECALLERS_BY_BRANCH[branchId];
  const assignedTo =
    stage === "Offer" || stage === "Negotiation" || stage === "Booking" || stage === "Brokerage received"
      ? branchId === "BR-PUN"
        ? "EMP-12"
        : "EMP-11"
      : tcPool[i % tcPool.length];

  const createdBy = i % 5 === 0 ? "EMP-09" : tcPool[0];
  const areaList = AREAS_BY_BRANCH[branchId];
  const area = areaList[i % areaList.length];
  const propList = PROPS_BY_BRANCH[branchId];
  const propertyId = propList[i % propList.length];

  // Make first 18 leads created today; next 12 yesterday; next 25 this week; rest this month
  const createdAt =
    i < 18
      ? minsAgo(25 + i * 22)
      : i < 30
      ? daysAgo(1, 10 + (i % 7))
      : i < 55
      ? daysAgo(2 + (i % 4), 11 + (i % 6))
      : daysAgo(7 + (i % 15), 12);

  // Deliberate uncontacted leads beyond SLA (first 5 leads from today/yesterday)
  const isUncontacted = i === 0 || i === 1 || i === 3 || i === 19 || i === 22;
  const firstQualifyingActionAt = isUncontacted
    ? null
    : new Date(new Date(createdAt).getTime() + (8 + (i % 18)) * 60_000).toISOString();

  // Some overdue follow-ups, some with no next follow-up (stale/exception)
  const isBookedOrClosed = stage === "Booking" || stage === "Brokerage received" || stage === "Lost";
  const nextFollowUpAt = isBookedOrClosed
    ? null
    : i % 13 === 0
    ? null // open lead missing next follow-up!
    : i % 5 === 0
    ? daysAgo(1 + (i % 4), 16) // overdue follow-up!
    : daysFromNow(1 + (i % 5), 11);

  const lastActivityAt = isUncontacted
    ? createdAt
    : i % 9 === 0
    ? daysAgo(8 + (i % 5)) // stale lead
    : hoursAgo(1 + (i % 12));

  const phone = `+9198${String(20410000 + i * 137).slice(0, 8)}`;
  const campaignId =
    source === "Meta ad"
      ? branchId === "BR-NM"
        ? "CMP-02"
        : "CMP-01"
      : source === "99acres"
      ? "CMP-03"
      : source === "Magicbricks"
      ? "CMP-04"
      : source === "website"
      ? "CMP-05"
      : source === "WhatsApp"
      ? "CMP-06"
      : null;

  return {
    id,
    name,
    phone,
    source,
    campaignId,
    branchId,
    assignedTo,
    createdBy,
    stage,
    temperature,
    createdAt,
    firstQualifyingActionAt,
    slaTargetMin: 15,
    nextFollowUpAt,
    lastActivityAt,
    daysInStage: i % 10 === 0 ? 9 : 1 + (i % 6),
    escalationOpen: isUncontacted || i % 14 === 0,
    qualification: {
      requirement: i % 7 === 0 ? "Rent" : i % 9 === 0 ? "Invest" : "Buy",
      area,
      budgetInr: i % 7 === 0 ? 65_000 : 11_500_000 + (i % 8) * 3_500_000,
      configuration: i % 3 === 0 ? "3 BHK" : i % 2 === 0 ? "2 BHK" : "4 BHK",
      purpose: i % 4 === 0 ? "Investment" : "End-use",
      timeline: i % 3 === 0 ? "Immediate" : i % 2 === 0 ? "1-3 months" : "3-6 months",
    },
    propertyId,
  };
});

// Build ~160 Call & WhatsApp events with Rohan Deshmukh (EMP-01) having a clear Manual Spike!
export const CALL_WHATSAPP_EVENTS: CallWhatsAppEvent[] = [];

// 1) Rohan Deshmukh (EMP-01) deliberate story: 18 Manual / Unverified logs vs 4 System Verified calls
for (let k = 0; k < 22; k++) {
  const isVerified = k < 4;
  CALL_WHATSAPP_EVENTS.push({
    id: `EVT-RD-${k + 1}`,
    leadId: LEADS[(k * 2) % 32].id,
    employeeId: "EMP-01",
    ownerAtEventTime: "EMP-01",
    channel: "call",
    direction: "outbound",
    verification: isVerified ? "System Verified" : "CRM Logged / Unverified",
    outcome: isVerified ? "connected" : k % 3 === 0 ? "no_answer" : "callback_requested",
    durationSec: isVerified ? 145 + k * 25 : 0,
    timestamp: k < 14 ? hoursAgo(0.5 + k * 0.4) : daysAgo(1, 14 + (k % 4)),
    note: isVerified
      ? "Cloud telephony connected call — qualification updated"
      : "Manually logged by telecaller without telephony bridge",
  });
}

// 2) Sneha Kulkarni (EMP-02), Pooja Sawant (EMP-03), Karan Joshi (EMP-04) healthy verified mix + WhatsApp
const OTHER_TCS = ["EMP-02", "EMP-03", "EMP-04"];
const OUTCOMES: CallOutcome[] = [
  "connected",
  "connected",
  "no_answer",
  "busy",
  "callback_requested",
  "invalid_number",
];
const WA_STATUSES: WhatsAppStatus[] = ["delivered", "read", "sent", "queued", "failed"];

let evtCounter = 1;
for (const empId of OTHER_TCS) {
  const branchLeads = LEADS.filter((l) => l.assignedTo === empId || l.branchId === (empId === "EMP-02" ? "BR-MUM" : empId === "EMP-03" ? "BR-NM" : "BR-PUN"));
  for (let j = 0; j < 26; j++) {
    const lead = branchLeads[j % branchLeads.length];
    const isCall = j % 3 !== 2;
    if (isCall) {
      const outcome = OUTCOMES[j % OUTCOMES.length];
      const verification: CallVerification =
        j % 9 === 0 ? "CRM Logged / Unverified" : j % 11 === 0 ? "Pending Verification" : "System Verified";
      CALL_WHATSAPP_EVENTS.push({
        id: `EVT-${evtCounter++}`,
        leadId: lead.id,
        employeeId: empId,
        ownerAtEventTime: lead.assignedTo,
        channel: "call",
        direction: j % 7 === 0 ? "inbound" : "outbound",
        verification,
        outcome,
        durationSec: outcome === "connected" ? 120 + (j % 5) * 45 : 18,
        timestamp: j < 14 ? hoursAgo(0.3 + j * 0.45) : daysAgo(1 + (j % 3), 11 + (j % 6)),
      });
    } else {
      const waStatus = WA_STATUSES[j % WA_STATUSES.length];
      CALL_WHATSAPP_EVENTS.push({
        id: `EVT-${evtCounter++}`,
        leadId: lead.id,
        employeeId: empId,
        ownerAtEventTime: lead.assignedTo,
        channel: "whatsapp",
        direction: "outbound",
        verification: waStatus === "failed" || waStatus === "queued" ? "Pending Verification" : "System Verified",
        whatsappStatus: waStatus,
        templateName: j % 2 === 0 ? "project_brochure_share" : "visit_confirmation_ist",
        durationSec: 0,
        timestamp: j < 15 ? hoursAgo(0.4 + j * 0.35) : daysAgo(1 + (j % 3), 15),
      });
    }
  }
}

// Add WhatsApp events for EMP-01 as well
for (let w = 0; w < 8; w++) {
  const waStatus: WhatsAppStatus = w < 2 ? "failed" : w < 4 ? "queued" : "delivered";
  CALL_WHATSAPP_EVENTS.push({
    id: `EVT-RD-WA-${w + 1}`,
    leadId: LEADS[w * 2].id,
    employeeId: "EMP-01",
    ownerAtEventTime: "EMP-01",
    channel: "whatsapp",
    direction: "outbound",
    verification: "System Verified",
    whatsappStatus: waStatus,
    templateName: "welcome_intro_en",
    durationSec: 0,
    timestamp: hoursAgo(1 + w * 0.6),
  });
}
