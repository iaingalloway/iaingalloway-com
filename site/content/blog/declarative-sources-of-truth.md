---
title: Declarative sources of truth make systems easier to govern
date: 2026-10-07
description: Writing down how a system should be configured, and letting software make it so, leads to better decisions and more reliable implementation
content-type: post
---

It is common that the problems that trip us up when managing complex systems are not technical problems at all, but rather problems of governance.

Imagine this scenario - a real-world example from a client of mine:

- You have a new customer, and your software needs to exchange data with their software over the internet
- To do that securely, you need to change your firewall: the system that decides which outside computers yours are allowed to connect to
- Your network is managed by an outside company
- You obtain a copy of their change request spreadsheet, and you fill it in with the changes you believe you need
- You email the spreadsheet to your manager for approval
- Your manager emails you to tell you they approve the change, but informs you that senior engineers from the infrastructure and security teams need to review and approve your changes
- You email the two senior engineers, and eventually arrange a meeting to give them the necessary context for your changes
- During the meeting, you answer questions and obtain verbal approval from the senior engineers
- You then email the spreadsheet to the outside company
- Their contract gives them five working days to make the change
- Five days later, you test the connection and discover that it does not work
- You raise a complaint through the outside company's support process, and eventually discover that the engineer who made the change mistyped one of the details from your spreadsheet
- You fill in a new change request spreadsheet to correct the error
- You email the new spreadsheet to your manager for approval, and then follow the same process with the senior engineers and the outside company
- You wait another five days for the outside company to fix the firewall, and then test again
- Three working weeks have passed while your new customer is unhappily waiting for data

The delays and errors are not due to any engineering need, but due to a fragmented process of approvals and manual interventions. In particular, when decisions are made about a system far (in time or across organisational boundaries) from the people who will implement them, we observe that a) the people making decisions make poorer decisions, and b) the people implementing decisions make more errors - in both cases due to a lack of immediate context and feedback.

Software engineering has developed practices that remove most of these delays and errors. They are usually described in technical terms, but the reasons they work are mostly about governance.

## What "as code" means

Over the past decade, many engineering teams have changed how they manage the systems they run. Instead of logging into a server or a firewall and changing its settings by hand, they write down how the system should be configured in text files. Those files are kept in a version control system which records every change ever made to them: what changed, who changed it, when, and why. The practice goes by names such as "infrastructure as code", "configuration as code", or more generally "everything as code".

Software then reads the files and makes the real systems match them. If the files say the firewall should allow connections from a particular customer, the software configures the firewall to do so. It can even keep checking afterwards, and if the real system stops matching the files it can either fix it automatically or raise an alert.

## A source of truth makes the current state readable

In the scenario above, nobody involved could easily look up how the firewall was actually configured. The spreadsheet described a change, but didn't show the state it was changing. The senior engineers were asked to approve a change to a system they could not see.

When the files drive the system, reading the files tells you what is true now. Engineers call this a "source of truth". It differs from a "system of record", such as a spreadsheet of firewall rules or a register of who has access to what. A system of record **describes** reality and depends on someone keeping it up to date, so it drifts. A source of truth **determines** reality: changing it is how the system changes, so it cannot fall behind.

The version history adds a second benefit. Every line has a history of who changed it, when, and why. Questions that would otherwise mean searching through old emails, such as "why do we allow this connection?", can be answered by reading the record.

A system that cannot be seen is difficult to govern. A source of truth makes the system visible to everyone who needs to make decisions about it.

## The proposal is exactly the change

Because the configuration is text, a proposed change can be shown exactly. A "diff" lists the lines being removed and the lines being added:

```diff
  allowed-connections:
    - name: Existing customer
      address: 203.0.113.10
+   - name: New customer
+     address: 198.51.100.25
```

Anyone who has read an amending bill will recognise the form. A bill does not restate the whole statute; it says "in section 4, for 'seven' substitute 'three'". The amendment is precise, and its effect on the statute book is unambiguous.

In most engineering teams, a diff is proposed through a "pull request": a request to make this exact change, open for review. Reviewers see what will happen, not a summary written by someone else. Discussion takes place beside the change. Automated checks run against it, catching errors such as a malformed address before any person reviews it. When reviewers approve, the pull request records who approved what, and when.

Rules can also determine who must review a change. A change to the firewall configuration can automatically require approval from the security team, without anyone needing to know who to email.

I have seen this encourage stakeholders to take part in decisions. On one project, operations managers who had never been involved in infrastructure changes started reviewing them, because they could see exactly what was being proposed and ask questions about it. People make better decisions when they are empowered to participate.

## Approving the change carries it out

Once a pull request is approved and accepted, software applies the change. Nobody retypes it into another system, nobody clicks around an admin interface, nobody emails anybody to tell them to do something. What was approved is exactly what happens.

Applied to the scenario at the start of this post: the engineer opens a pull request adding the new firewall rule. Automated checks confirm it is well formed. The infrastructure and security teams are asked to review it. They read the exact change, ask any questions in the pull request, and approve it. The change is applied within minutes, and the engineer can test it the same day. If the test reveals a problem, the fix is another small pull request.

Three working weeks become an hour. The engineering work is the same - the governance is different.

## Beyond corporate technology departments

Nothing about this approach is specific to firewalls and servers. Many organisational decisions follow the same pattern: someone decides something, and then someone else has to make several systems reflect it.

Consider data retention. Following a compliance review, an organisation decides to keep customer data for three years rather than seven. A new policy document is approved and published. Publishing the document does not change the scheduled jobs that delete old records, or the instructions given to the companies that process data on the organisation's behalf. Until each of those is updated, the policy says three years and the systems keep data for seven.

If the retention period is held in a source of truth that **drives** those systems, the decision and its implementation become one step. The proposal is a one-line change from `retention-period: 7y` to `3y`. The people responsible for data protection review and approve it. Once it is approved, the connected systems are updated, and any that cannot be updated automatically are flagged for someone to deal with.

This approach only works to the extent that the implementation step can be automated:

- Changing `nuclear-power-plants: 2` to `3` in a text file does not magically build a power station, but I can change the rules by which my household hot water system shifts energy use to cheaper, greener hours based on my smart tariff
- We can't fix the potholes on Leith Walk with `potholes: 0`, but we can manage updates to road maintenance policies, schedules, and approved suppliers
- `libraries: 5` won't conjure any libraries, but `sunday.closing-time: "17:00"` could update the website, the heating schedule, the booking system, and the timing of the "library closes in 15 minutes" announcement on the tannoy

So much of our shared life is already digital. A charity's safeguarding policy, a housing co-operative's house rules, and a community group's constitution are all digital documents. Who belongs to a group, who holds which role, and who can get into the shared inbox, the mailing list, or the bank account are settings in software systems, most of which can be changed by other software. The rules about who must agree to which changes are themselves information that can be written down.

Each of these can be held in a source of truth and changed in the same way: a proposed change, reviewed by the right people, applied automatically once approved.

## Bringing this to more organisations

This doesn't have to mean more work. The firewall rule had to change either way; the only difference is whether someone changes it by editing a file or by clicking through an administration screen. A source of truth is not a second record to keep up to date alongside the real system, because changing it is how the real system changes.

Nor does it mean giving up the ability to act quickly. Teams that work this way usually keep a "break-glass" procedure, through which named people can make an urgent change without the usual approvals. Each use is recorded and prominently flagged. If the automation itself fails, the team can temporarily fall back to changing systems by hand, as they did before.

And it does not mean everyone has to learn engineering tools. Friendly editing interfaces can sit on top of a version-controlled source of truth, as I described in a [previous post about git-backed content management systems]({{< ref "git-backed-cms.md" >}}).

These practices are still emerging, even within software engineering. Many large technology companies have yet to adopt them fully, and they are rarely used outwith infrastructure managed by specialist engineering teams.

I am working on ways to bring the same benefits to organisations of all sizes, including charities, not-for-profits, and community groups that have no engineering team of their own.
