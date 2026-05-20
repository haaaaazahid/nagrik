/**
 * SLA & Priority Calculation Engine
 */

const DEFAULT_SLA_HOURS = {
  Road: 72,
  Garbage: 24,
  Water: 48,
  Electricity: 12,
  Safety: 4,
  Other: 96
};

/**
 * Calculate the priority and SLA deadline for a new complaint.
 * @param {string} category 
 * @param {number} clusterSize - Number of similar complaints nearby
 * @returns {{priority: string, deadline: Date}}
 */
const calculateSLA = (category, clusterSize = 1) => {
  let priority = 'Low';
  let hours = DEFAULT_SLA_HOURS[category] || DEFAULT_SLA_HOURS.Other;

  // Escalate based on type
  if (['Safety', 'Electricity'].includes(category)) {
    priority = 'High';
  } else if (['Water', 'Garbage'].includes(category)) {
    priority = 'Medium';
  }

  // Escalate based on cluster size (many people reporting same issue)
  if (clusterSize >= 5 && priority !== 'High') {
    priority = 'High';
    hours = Math.max(hours / 2, 12); // Halve the SLA time, min 12h
  } else if (clusterSize >= 10) {
    priority = 'Emergency';
    hours = Math.max(hours / 4, 4); 
  }

  const deadline = new Date();
  deadline.setHours(deadline.getHours() + hours);

  return { priority, deadline };
};

module.exports = {
  calculateSLA
};
