// -----------------------------------------------------------------------
// The backend does not expose "list" endpoints for Contracts, Milestones
// or Deliverables (e.g. no GET /contracts, GET /milestones/by-contract).
// To keep the workflow usable end-to-end from the UI, we keep a small
// local index of IDs returned by the backend when they are created
// (contract_id, milestone_id, deliverable_id) keyed by project/contract.
// This is purely a client-side convenience cache, NOT a source of truth -
// all authorization & status logic still lives on the backend.
// -----------------------------------------------------------------------

const KEY = "fm_workspace_v1";

function readAll() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
}

function writeAll(data) {
  localStorage.setItem(KEY, JSON.stringify(data));
}

export function getWorkspace() {
  return readAll();
}

export function saveContract(projectId, contract) {
  const data = readAll();
  data.contracts = data.contracts || {};
  data.contracts[projectId] = contract;
  writeAll(data);
}

export function getContract(projectId) {
  const data = readAll();
  return data.contracts && data.contracts[projectId];
}

export function saveMilestone(contractId, milestone) {
  const data = readAll();
  data.milestones = data.milestones || {};
  data.milestones[contractId] = data.milestones[contractId] || [];
  data.milestones[contractId].push(milestone);
  writeAll(data);
}

export function getMilestones(contractId) {
  const data = readAll();
  return (data.milestones && data.milestones[contractId]) || [];
}

export function updateMilestone(contractId, milestoneId, patch) {
  const data = readAll();
  const list = (data.milestones && data.milestones[contractId]) || [];
  const idx = list.findIndex((m) => m.id === milestoneId);
  if (idx >= 0) {
    list[idx] = { ...list[idx], ...patch };
    data.milestones[contractId] = list;
    writeAll(data);
  }
}

export function saveMyProposal(proposal) {
  const data = readAll();
  data.myProposals = data.myProposals || [];
  data.myProposals.push(proposal);
  writeAll(data);
}

export function getMyProposals() {
  const data = readAll();
  return data.myProposals || [];
}
