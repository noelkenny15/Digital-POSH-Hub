import { RubricCriterionKey, SimulatorScenario } from '../types';

export const RUBRIC_LABELS: Record<RubricCriterionKey, { label: string; description: string }> = {
  boundaries: {
    label: 'Professional Boundaries',
    description: 'Recognizing and upholding respectful personal and workplace boundaries.',
  },
  communication: {
    label: 'Respectful Communication',
    description: 'Using calm, clear, non-escalatory, and dignified language.',
  },
  policyAwareness: {
    label: 'Policy Awareness',
    description: 'Applying workplace POSH awareness principles accurately.',
  },
  reportingChannels: {
    label: 'Reporting Channels',
    description: 'Knowing appropriate official resources and support channels.',
  },
  escalation: {
    label: 'Appropriate Escalation',
    description: 'Seeking authorized support rather than mishandling or ignoring concerns.',
  },
  confidentiality: {
    label: 'Confidentiality',
    description: 'Protecting privacy and avoiding rumours or unauthorized disclosures.',
  },
};

export const SEED_SCENARIOS: SimulatorScenario[] = [
  {
    id: 'scn-repeated-comments',
    title: 'Repeated Inappropriate Personal Comments',
    category: 'Boundaries & Communication',
    difficulty: 'Foundation',
    durationMinutes: 6,
    summary:
      'A fictional colleague repeatedly makes unsolicited remarks about your appearance and personal life near the office pantry.',
    contextTags: ['Verbal Conduct', 'Boundaries', 'In-Office'],
    learningFocus: ['boundaries', 'communication', 'policyAwareness', 'reportingChannels'],
    steps: [
      {
        id: 's1',
        speaker: 'Narrator (Fictional Scenario)',
        speakerRole: 'Product Operations Floor • Tuesday Morning',
        narrative:
          'Over the past two weeks, a peer from another team has made repeated comments about your outfits and asked intrusive questions about your personal plans, even after you tried changing the subject.',
        prompt: 'How do you respond the next time this happens?',
        choices: [
          {
            id: 'c1a',
            label: 'Laugh it off awkwardly and hope they stop on their own.',
            quality: 'needs_improvement',
            implicationExplanation:
              'While understandable in the moment, laughing things off may inadvertently signal that the remarks are welcome or harmless, allowing the pattern to continue.',
            betterResponse:
              '"I prefer keeping conversations focused on work. Please refrain from commenting on my appearance or personal life."',
            whyBetter:
              'A calm, direct boundary clearly communicates that the remarks are unwelcome without escalating emotionally.',
            rubricScores: { boundaries: 45, communication: 55, policyAwareness: 50 },
            nextStepId: 's2',
          },
          {
            id: 'c1b',
            label:
              'State calmly and clearly that you are uncomfortable with personal remarks and prefer keeping discussions work-focused.',
            quality: 'optimal',
            implicationExplanation:
              'Clear, polite boundary-setting directly communicates expectations and helps preserve a professional environment.',
            whyBetter:
              'This balances firmness with respectful communication and reinforces personal boundaries.',
            rubricScores: { boundaries: 95, communication: 92, policyAwareness: 88 },
            nextStepId: 's2',
          },
          {
            id: 'c1c',
            label: 'Post a sarcastic message about the colleague in a team group chat.',
            quality: 'needs_improvement',
            implicationExplanation:
              'Public call-outs in group chats can create reputational harm, break confidentiality norms, and escalate workplace friction.',
            betterResponse:
              'Address the boundary calmly in the moment or review official workplace support options privately.',
            whyBetter:
              'Private, respectful communication keeps the focus on behaviour while protecting everyone’s dignity.',
            rubricScores: { boundaries: 50, communication: 35, confidentiality: 30 },
            nextStepId: 's2',
          },
        ],
      },
      {
        id: 's2',
        speaker: 'Narrator (Fictional Scenario)',
        speakerRole: 'Following Week',
        narrative:
          'Despite your clear cue, the colleague makes another suggestive remark about your attire during a small hallway conversation.',
        prompt: 'What is the most constructive next step?',
        choices: [
          {
            id: 'c2a',
            label:
              'Review your organization’s official POSH policy and contact details for authorized support channels or the Internal Committee, keeping brief factual notes privately.',
            quality: 'optimal',
            implicationExplanation:
              'When boundaries continue to be crossed, reviewing official policy resources and consulting authorized channels ensures fair, confidential guidance.',
            whyBetter:
              'It follows established workplace pathways and avoids informal gossip or retaliation.',
            rubricScores: { policyAwareness: 95, reportingChannels: 96, escalation: 92, confidentiality: 90 },
          },
          {
            id: 'c2b',
            label: 'Tell several colleagues across the floor to warn them about the person.',
            quality: 'partial',
            implicationExplanation:
              'Seeking peer empathy is human, but spreading details broadly across the team risks rumours and breaches privacy expectations.',
            betterResponse:
              'Keep personal notes private and consult official policy channels rather than broadcasting details to peers.',
            whyBetter:
              'Authorized channels protect confidentiality and impartiality.',
            rubricScores: { confidentiality: 42, reportingChannels: 55, escalation: 50 },
          },
        ],
      },
    ],
  },
  {
    id: 'scn-uncomfortable-messages',
    title: 'Uncomfortable After-Hours Messages',
    category: 'Digital Conduct',
    difficulty: 'Foundation',
    durationMinutes: 6,
    summary:
      'A fictional coworker repeatedly sends late-night non-work texts and compliments on a messaging app despite neutral replies.',
    contextTags: ['Digital Channels', 'Hybrid Work', 'After Hours'],
    learningFocus: ['boundaries', 'policyAwareness', 'reportingChannels', 'confidentiality'],
    steps: [
      {
        id: 's1',
        speaker: 'Narrator (Fictional Scenario)',
        speakerRole: 'Personal & Work Chat • 10:15 PM',
        narrative:
          'After collaborating on a quarterly sprint, a fictional colleague begins texting late at night with personal remarks unrelated to the project.',
        prompt: 'Which response best upholds professional digital boundaries?',
        choices: [
          {
            id: 'c1a',
            label: 'Reply with brief friendly emojis so things don’t feel tense on the project.',
            quality: 'needs_improvement',
            implicationExplanation:
              'Polite emojis are sometimes misread as encouragement. Keeping expectations vague can prolong discomfort.',
            betterResponse:
              '"Let’s keep all project communication on our official work channel during business hours."',
            whyBetter:
              'Moving back to approved channels creates an unambiguous professional norm.',
            rubricScores: { boundaries: 48, communication: 58, policyAwareness: 52 },
            nextStepId: 's2',
          },
          {
            id: 'c1b',
            label:
              'Respond politely asking to keep conversations strictly to official work channels during working hours.',
            quality: 'optimal',
            implicationExplanation:
              'Directing communication to official work tools establishes clear digital etiquette without hostility.',
            whyBetter:
              'It uses calm, respectful phrasing while reinforcing workplace boundaries.',
            rubricScores: { boundaries: 96, communication: 90, policyAwareness: 88 },
            nextStepId: 's2',
          },
        ],
      },
      {
        id: 's2',
        speaker: 'Narrator (Fictional Scenario)',
        speakerRole: 'Next Business Day',
        narrative:
          'The colleague ignores your message and sends another personal note before your morning stand-up.',
        prompt: 'How should you proceed?',
        choices: [
          {
            id: 'c2a',
            label:
              'Preserve confidentiality, avoid sharing screenshots in peer groups, and consult official policy/HR/IC resources for guidance.',
            quality: 'optimal',
            implicationExplanation:
              'Consulting authorized channels keeps the situation private and ensures you receive accurate procedural information.',
            whyBetter:
              'It protects both your privacy and the integrity of any official process.',
            rubricScores: { reportingChannels: 95, confidentiality: 96, escalation: 92 },
          },
          {
            id: 'c2b',
            label: 'Forward screenshots to a few friends at work to ask if they think it crosses the line.',
            quality: 'partial',
            implicationExplanation:
              'Crowdsourcing judgement among peers risks spreading private messages and creating workplace bias.',
            betterResponse:
              'Review your official POSH policy privately and seek guidance through authorized channels.',
            whyBetter:
              'Official channels provide confidential, neutral support.',
            rubricScores: { confidentiality: 40, reportingChannels: 50, escalation: 55 },
          },
        ],
      },
    ],
  },
  {
    id: 'scn-manager-remarks',
    title: 'Inappropriate Remarks in a Team Meeting',
    category: 'Power Dynamics',
    difficulty: 'Intermediate',
    durationMinutes: 7,
    summary:
      'During a hybrid review meeting, a fictional senior manager makes uncomfortable remarks targeting a team member’s personal background.',
    contextTags: ['Leadership', 'Meeting Norms', 'Power Dynamics'],
    learningFocus: ['boundaries', 'communication', 'escalation', 'reportingChannels'],
    steps: [
      {
        id: 's1',
        speaker: 'Narrator (Fictional Scenario)',
        speakerRole: 'Quarterly Review Meeting • Video Call',
        narrative:
          'Midway through presenting metrics, a fictional senior manager makes an awkward, personal remark about a junior colleague, causing visible silence across the call.',
        prompt: 'As an attendee on the call, what is the most constructive immediate reaction?',
        choices: [
          {
            id: 'c1a',
            label: 'Chuckle along to ease the awkwardness and keep the meeting moving.',
            quality: 'needs_improvement',
            implicationExplanation:
              'Laughing along can reinforce disrespectful norms and make the targeted colleague feel isolated.',
            betterResponse:
              'Stay neutral and politely redirect the discussion back to the agenda, then check in privately afterward.',
            whyBetter:
              'De-escalation supports dignity without publicly ambushing anyone.',
            rubricScores: { boundaries: 40, communication: 45, policyAwareness: 50 },
            nextStepId: 's2',
          },
          {
            id: 'c1b',
            label:
              'Politely steer the meeting back to the agenda topic, avoiding reinforcement of the remark.',
            quality: 'optimal',
            implicationExplanation:
              'Calm redirection interrupts the uncomfortable moment and keeps the team meeting focused and respectful.',
            whyBetter:
              'It uses the bystander "Distract" technique safely even across reporting levels.',
            rubricScores: { boundaries: 90, communication: 94, policyAwareness: 85 },
            nextStepId: 's2',
          },
        ],
      },
      {
        id: 's2',
        speaker: 'Narrator (Fictional Scenario)',
        speakerRole: 'After the Meeting',
        narrative:
          'The junior colleague messages you privately saying they felt singled out and unsure how to navigate a remark made by a senior leader.',
        prompt: 'How do you support them responsibly?',
        choices: [
          {
            id: 'c2a',
            label:
              'Listen empathetically, keep the conversation confidential, and share links to the official POSH policy and IC directory so they know their options.',
            quality: 'optimal',
            implicationExplanation:
              'Power dynamics make independent official channels especially important. Offering supportive information respects their agency.',
            whyBetter:
              'It maintains privacy, avoids forcing a decision, and points to authorized resources.',
            rubricScores: { reportingChannels: 96, confidentiality: 94, escalation: 90 },
          },
          {
            id: 'c2b',
            label: 'Tell them not to raise it because challenging a senior manager might hurt appraisals.',
            quality: 'needs_improvement',
            implicationExplanation:
              'Discouraging someone from exploring official options undermines psychological safety and non-retaliation principles.',
            betterResponse:
              'Listen without judgement and share official, confidential support options.',
            whyBetter:
              'Every employee has the right to a safe, respectful workplace.',
            rubricScores: { policyAwareness: 28, reportingChannels: 30, escalation: 30 },
          },
        ],
      },
    ],
  },
  {
    id: 'scn-witness-behaviour',
    title: 'Witnessing Inappropriate Workplace Behaviour',
    category: 'Bystander Awareness',
    difficulty: 'Foundation',
    durationMinutes: 5,
    summary:
      'You observe a fictional team member repeatedly interrupting and making unwelcome personal remarks toward an intern during an offsite.',
    contextTags: ['Bystander', 'Offsite', 'Intern Safety'],
    learningFocus: ['boundaries', 'communication', 'policyAwareness', 'escalation'],
    steps: [
      {
        id: 's1',
        speaker: 'Narrator (Fictional Scenario)',
        speakerRole: 'Team Offsite Lounge • Early Evening',
        narrative:
          'During an official team offsite, you notice an intern looking visibly uneasy while a colleague continues standing too close and making personal compliments.',
        prompt: 'What is the best bystander response?',
        choices: [
          {
            id: 'c1a',
            label:
              'Walk over casually, interrupt with a work-related question or invite the intern to join your group, and check in privately.',
            quality: 'optimal',
            implicationExplanation:
              'Creating a polite exit lets the intern step away comfortably without escalating tension in a social setting.',
            whyBetter:
              'Offsites are extended workplaces, and supportive bystander actions prevent escalation early.',
            rubricScores: { boundaries: 95, communication: 92, policyAwareness: 90 },
            nextStepId: 's2',
          },
          {
            id: 'c1b',
            label: 'Assume it is none of your business since the intern has not complained.',
            quality: 'needs_improvement',
            implicationExplanation:
              'Interns often hesitate to speak up due to limited tenure. Silence can leave vulnerable colleagues feeling unsupported.',
            betterResponse:
              'Politely create space for the intern to step away and check whether they are comfortable.',
            whyBetter:
              'Shared accountability keeps workplace events welcoming for everyone.',
            rubricScores: { boundaries: 40, escalation: 35, policyAwareness: 45 },
            nextStepId: 's2',
          },
        ],
      },
      {
        id: 's2',
        speaker: 'Narrator (Fictional Scenario)',
        speakerRole: 'Following Morning',
        narrative:
          'The intern thanks you and asks whether offsites are covered under company POSH policies.',
        prompt: 'What accurate educational information can you share?',
        choices: [
          {
            id: 'c2a',
            label:
              'Confirm that official offsites and work travel are generally treated as extended workplaces, and share where to find the policy and IC contacts.',
            quality: 'optimal',
            implicationExplanation:
              'Sharing accurate policy information empowers interns to understand their protections without giving formal legal rulings.',
            whyBetter:
              'Clear, factual orientation builds confidence in organizational support systems.',
            rubricScores: { policyAwareness: 96, reportingChannels: 94, confidentiality: 90 },
          },
          {
            id: 'c2b',
            label: 'Say that offsites are informal events outside the office, so policies do not apply.',
            quality: 'needs_improvement',
            implicationExplanation:
              'This is inaccurate — work-related offsites and travel fall within extended workplace expectations.',
            betterResponse:
              'Point directly to the organization’s POSH policy and official support contacts.',
            whyBetter:
              'Accurate awareness prevents misunderstanding of workplace safety scope.',
            rubricScores: { policyAwareness: 25, reportingChannels: 35 },
          },
        ],
      },
    ],
  },
  {
    id: 'scn-unwanted-contact',
    title: 'Unwanted Physical Contact',
    category: 'Boundaries & Safety',
    difficulty: 'Intermediate',
    durationMinutes: 6,
    summary:
      'A fictional colleague repeatedly places a hand on a teammate’s shoulder during desk discussions despite visible discomfort.',
    contextTags: ['Physical Boundaries', 'Consent', 'In-Office'],
    learningFocus: ['boundaries', 'communication', 'reportingChannels', 'confidentiality'],
    steps: [
      {
        id: 's1',
        speaker: 'Narrator (Fictional Scenario)',
        speakerRole: 'Open Office Workspace',
        narrative:
          'While reviewing a spreadsheet, a fictional colleague leans in closely and places a hand on your shoulder even after you shift slightly away.',
        prompt: 'How do you handle this moment clearly and professionally?',
        choices: [
          {
            id: 'c1a',
            label:
              'Step back slightly and say calmly, "Please give me some space — I’m not comfortable with physical contact while working."',
            quality: 'optimal',
            implicationExplanation:
              'Respecting personal space is a basic workplace boundary. Clear, calm wording communicates expectations unmistakably.',
            whyBetter:
              'It reinforces bodily autonomy politely and professionally.',
            rubricScores: { boundaries: 98, communication: 94, policyAwareness: 90 },
            nextStepId: 's2',
          },
          {
            id: 'c1b',
            label: 'Stay silent because you worry speaking up might make you seem overly sensitive.',
            quality: 'needs_improvement',
            implicationExplanation:
              'Personal comfort is valid regardless of intent. Staying silent often allows unwanted habits to continue.',
            betterResponse:
              'Politely request personal space right away or seek guidance through official channels.',
            whyBetter:
              'Clear boundaries protect comfort and focus.',
            rubricScores: { boundaries: 42, communication: 45, policyAwareness: 55 },
            nextStepId: 's2',
          },
        ],
      },
      {
        id: 's2',
        speaker: 'Narrator (Fictional Scenario)',
        speakerRole: 'Later That Week',
        narrative:
          'The colleague dismisses your boundary by saying "I’m just friendly with everyone."',
        prompt: 'What principle best applies here?',
        choices: [
          {
            id: 'c2a',
            label:
              'Recognize that impact and consent outweigh casual intent, maintain your boundary, and explore official policy/IC channels if unwelcome conduct continues.',
            quality: 'optimal',
            implicationExplanation:
              'Friendly intent does not override another person’s personal boundary in a professional workplace.',
            whyBetter:
              'It aligns squarely with established POSH awareness principles.',
            rubricScores: { policyAwareness: 95, reportingChannels: 92, boundaries: 96, escalation: 90 },
          },
          {
            id: 'c2b',
            label: 'Accept their explanation and avoid bringing up boundaries again.',
            quality: 'needs_improvement',
            implicationExplanation:
              'Accepting dismissal of personal space erodes workplace dignity standards.',
            betterResponse:
              'Reiterate personal boundaries calmly and review authorized workplace support options.',
            whyBetter:
              'Respectful norms depend on honouring stated boundaries.',
            rubricScores: { boundaries: 35, policyAwareness: 40 },
          },
        ],
      },
    ],
  },
  {
    id: 'scn-inappropriate-jokes',
    title: 'Responding to Inappropriate Jokes',
    category: 'Workplace Culture',
    difficulty: 'Foundation',
    durationMinutes: 5,
    summary:
      'A fictional group chat routinely shares suggestive jokes and memes during Friday afternoons, making new joiners uncomfortable.',
    contextTags: ['Team Chat', 'Humour', 'Inclusion'],
    learningFocus: ['boundaries', 'communication', 'policyAwareness'],
    steps: [
      {
        id: 's1',
        speaker: 'Narrator (Fictional Scenario)',
        speakerRole: 'Unofficial Project Chat Group',
        narrative:
          'A fictional coworker posts a suggestive meme in a group thread that includes interns and new hires.',
        prompt: 'How can you help keep the digital space respectful?',
        choices: [
          {
            id: 'c1a',
            label: 'React with a neutral "haha" so you fit in with the team.',
            quality: 'needs_improvement',
            implicationExplanation:
              'Endorsing inappropriate content normalizes exclusion and can make newer colleagues hesitate to participate.',
            betterResponse:
              'Do not amplify the post; gently remind the group to keep shared channels respectful and inclusive.',
            whyBetter:
              'Team norms are shaped by what gets praised or ignored.',
            rubricScores: { boundaries: 45, communication: 50, policyAwareness: 48 },
            nextStepId: 's2',
          },
          {
            id: 'c1b',
            label:
              'Politely note that the thread includes everyone and ask to keep shared team channels professional.',
            quality: 'optimal',
            implicationExplanation:
              'A brief, calm reminder sets healthy expectations without lecturing or creating unnecessary drama.',
            whyBetter:
              'It promotes inclusive communication proactively.',
            rubricScores: { boundaries: 92, communication: 94, policyAwareness: 90 },
            nextStepId: 's2',
          },
        ],
      },
      {
        id: 's2',
        speaker: 'Narrator (Fictional Scenario)',
        speakerRole: 'Next Day',
        narrative:
          'Someone replies "Relax, it’s just an unofficial group!"',
        prompt: 'What is the most accurate response?',
        choices: [
          {
            id: 'c2a',
            label:
              'Explain calmly that respectful workplace standards still matter whenever coworkers interact in shared group spaces.',
            quality: 'optimal',
            implicationExplanation:
              'Shared spaces among colleagues influence psychological safety regardless of whether the channel is labelled "informal".',
            whyBetter:
              'Consistent respect helps everyone feel welcome.',
            rubricScores: { policyAwareness: 94, communication: 90, boundaries: 92 },
          },
          {
            id: 'c2b',
            label: 'Agree that only emails sent to leadership count as workplace communication.',
            quality: 'needs_improvement',
            implicationExplanation:
              'Narrowing expectations to formal emails overlooks everyday digital interactions.',
            betterResponse:
              'Reinforce that dignity and mutual respect apply across all team interactions.',
            whyBetter:
              'Inclusive culture requires consistent standards.',
            rubricScores: { policyAwareness: 30, communication: 45 },
          },
        ],
      },
    ],
  },
  {
    id: 'scn-manager-receives-concern',
    title: 'Manager Receiving a Team Member Concern',
    category: 'Leadership Response',
    difficulty: 'Managerial',
    durationMinutes: 7,
    summary:
      'A fictional direct report confides in you as their manager about feeling uncomfortable with a peer’s behaviour.',
    contextTags: ['Managerial', 'Confidentiality', 'Escalation'],
    learningFocus: ['communication', 'policyAwareness', 'reportingChannels', 'escalation', 'confidentiality'],
    steps: [
      {
        id: 's1',
        speaker: 'Narrator (Fictional Scenario)',
        speakerRole: '1:1 Check-In • Private Room',
        narrative:
          'During a routine 1:1, a fictional team member hesitantly mentions that a colleague’s repeated remarks are affecting their focus, and asks "What should I do?"',
        prompt: 'What is your most appropriate response as a manager?',
        choices: [
          {
            id: 'c1a',
            label:
              'Thank them for speaking up, listen without judgement, reassure them of confidentiality limits, and explain the official policy and IC channels.',
            quality: 'optimal',
            implicationExplanation:
              'Managers should provide empathetic listening and accurate navigation to authorized channels — without promising secrecy that conflicts with policy or making legal judgements.',
            whyBetter:
              'It protects fairness, dignity, and procedural integrity.',
            rubricScores: { communication: 96, policyAwareness: 94, reportingChannels: 96, confidentiality: 92 },
            nextStepId: 's2',
          },
          {
            id: 'c1b',
            label: 'Immediately promise to call the other colleague into a room and sort it out informally yourself.',
            quality: 'needs_improvement',
            implicationExplanation:
              'Conducting an informal investigation or confrontation can compromise confidentiality, heighten tension, and bypass established IC processes.',
            betterResponse:
              'Listen neutrally and guide the employee toward authorized policy/IC channels.',
            whyBetter:
              'Formal sensitivity matters require impartial, authorized processes.',
            rubricScores: { escalation: 30, confidentiality: 42, policyAwareness: 38 },
            nextStepId: 's2',
          },
        ],
      },
      {
        id: 's2',
        speaker: 'Narrator (Fictional Scenario)',
        speakerRole: 'End of Conversation',
        narrative:
          'The employee asks whether you will mention this during the upcoming team sprint retrospective.',
        prompt: 'What is the right commitment?',
        choices: [
          {
            id: 'c2a',
            label:
              'Confirm you will not discuss the personal matter in team meetings and will only involve authorized channels as outlined in company policy.',
            quality: 'optimal',
            implicationExplanation:
              'Preserving strict confidentiality prevents gossip and shields both employees from premature judgement.',
            whyBetter:
              'It builds trust in respectful leadership.',
            rubricScores: { confidentiality: 98, escalation: 90, communication: 92 },
          },
          {
            id: 'c2b',
            label: 'Mention vaguely to the team that someone complained so everyone stays careful.',
            quality: 'needs_improvement',
            implicationExplanation:
              'Vague hints often trigger speculation, gossip, and potential retaliation against the speaker.',
            betterResponse:
              'Keep sensitive matters strictly private and separate from routine team forums.',
            whyBetter:
              'Confidentiality protects everyone’s dignity.',
            rubricScores: { confidentiality: 20, communication: 35 },
          },
        ],
      },
    ],
  },
  {
    id: 'scn-retaliation-witness',
    title: 'Witnessing Possible Retaliation',
    category: 'Non-Retaliation',
    difficulty: 'Managerial',
    durationMinutes: 6,
    summary:
      'After a fictional employee raises a workplace concern through proper channels, you notice them suddenly excluded from key meetings.',
    contextTags: ['Non-Retaliation', 'Fairness', 'Governance'],
    learningFocus: ['policyAwareness', 'escalation', 'confidentiality', 'reportingChannels'],
    steps: [
      {
        id: 's1',
        speaker: 'Narrator (Fictional Scenario)',
        speakerRole: 'Project Planning Cycle',
        narrative:
          'A fictional high-performing analyst who recently consulted authorized support channels is abruptly removed from a flagship client call without objective performance rationale.',
        prompt: 'How should you think about and respond to this observation?',
        choices: [
          {
            id: 'c1a',
            label:
              'Recognize potential retaliation risk, keep details strictly confidential, and escalate factually through authorized HR governance or policy channels.',
            quality: 'optimal',
            implicationExplanation:
              'Non-retaliation is essential for workplace trust. Raising objective concerns through authorized channels protects fairness without spreading rumours.',
            whyBetter:
              'It upholds impartiality and policy safeguards promptly.',
            rubricScores: { policyAwareness: 96, escalation: 95, reportingChannels: 92, confidentiality: 92 },
            nextStepId: 's2',
          },
          {
            id: 'c1b',
            label: 'Ignore the exclusion because it might just be a coincidence and you don’t want to get involved.',
            quality: 'needs_improvement',
            implicationExplanation:
              'Leaving potential retaliation unexamined discourages others from speaking up safely.',
            betterResponse:
              'Check for objective business rationale or raise a confidential concern with authorized governance leads.',
            whyBetter:
              'Proactive fairness preserves psychological safety.',
            rubricScores: { policyAwareness: 40, escalation: 32 },
            nextStepId: 's2',
          },
        ],
      },
      {
        id: 's2',
        speaker: 'Narrator (Fictional Scenario)',
        speakerRole: 'Governance Follow-Up',
        narrative:
          'Another teammate asks you directly why the analyst was taken off the meeting invite.',
        prompt: 'What is the most responsible reply?',
        choices: [
          {
            id: 'c2a',
            label:
              'Decline to speculate about confidential matters and steer the conversation back to meeting deliverables.',
            quality: 'optimal',
            implicationExplanation:
              'Refusing to speculate stops rumours and upholds strict privacy.',
            whyBetter:
              'Confidentiality applies equally to observers and leaders.',
            rubricScores: { confidentiality: 98, communication: 92 },
          },
          {
            id: 'c2b',
            label: 'Whisper that it might be related to a recent policy complaint.',
            quality: 'needs_improvement',
            implicationExplanation:
              'Sharing unverified speculation harms reputations and undermines confidentiality safeguards.',
            betterResponse:
              'Stay neutral and avoid speculating about personal or confidential matters.',
            whyBetter:
              'Rumours harm workplace fairness.',
            rubricScores: { confidentiality: 18, communication: 30 },
          },
        ],
      },
    ],
  },
];
