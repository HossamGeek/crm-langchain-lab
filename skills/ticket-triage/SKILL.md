---
name: ticket-triage
description: Analyze CRM tickets and recommend priority.
keywords:
  - ticket triage
  - ticket priority
  - أولوية التذكرة
  - تحليل التذكرة
---

# Ticket Triage

## Goal

Analyze a CRM ticket and recommend its priority.

## Steps

1. Retrieve the ticket using get_ticket.
2. Review the available title and status.
3. Identify missing information.
4. Recommend a priority only when evidence supports it.
5. Explain the reason.
6. Suggest the next action.

## Priority Guidelines

- HIGH: Confirmed widespread service disruption.
- MEDIUM: A confirmed issue affecting one customer.
- LOW: A cosmetic or non-blocking issue.

## Rules

- Do not invent customer impact.
- Ask for more details when evidence is insufficient.
- Do not update the ticket automatically.
