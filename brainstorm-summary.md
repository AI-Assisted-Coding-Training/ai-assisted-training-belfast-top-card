---
title: "Planning Poker MVP"
date: 2026-12-14T13:47:35Z
speakers: [Adam Wołowski]
---

# Planning Poker MVP

## Vision

Build a lightweight web app for teams to estimate work items together using Planning Poker. Participants submit private estimates, then reveal them so the team can discuss differences and agree on a value.

## Users and personas

- Team members who estimate work items.
- An organizer who sets up the session and chooses the agreed estimate.

## Goals and desired outcomes

- Make it easy for a team to run an estimation session without requiring participants to create accounts.
- Keep estimates private until the reveal, so participants can vote independently.
- Keep the MVP simple rather than adding complex role, authentication, or ticket-processing features.

## Proposed scope

- Participants identify themselves with a name.
- The organizer can create a session and share its link with participants.
- Provide a place to enter links to the work items being discussed.
- Show a set of estimation cards; Fibonacci values were given as an example.
- Keep submitted estimates hidden until they are revealed.
- Allow the organizer to choose the agreed estimate.
- Show a session-end leaderboard or similar result, rather than emphasizing competition during estimation.

## Out of scope

- Password-based organizer login was considered unnecessary for the MVP.
- Saving historical sessions was not wanted.
- Automatically writing estimates back to Jira or another ticketing system was not established as MVP scope.

## Requirements and constraints

- Use the existing backend; its capabilities constrain what the frontend can support.
- Use the corporate branding represented by the existing coming-soon page.
- Aim for WCAG 2.2 AA accessibility.
- Keep the experience lightweight; avoid complicating the MVP with extensive participant-role configuration.

## Risks and open questions

- Confirm how session access works: the discussion described sessions as public and shareable by link, but did not settle whether a separate session code or other access control is needed.
- Confirm whether votes are revealed by an organizer action, a timer, or another discussion flow. A timer and a pause/discussion indicator were both raised.
- Clarify how non-voting attendees are represented and whether the organizer can explicitly bypass voting.
- Confirm the estimate-selection and ticket update workflow, including whether any Jira integration is feasible with the existing backend.
- Define the session-end leaderboard: the group did not settle what it measures or whether it should include fastest/slowest voters.
- Check whether the backend supports retaining session results; the conversation questioned this, while historical sessions were not wanted.
