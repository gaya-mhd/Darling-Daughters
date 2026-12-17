(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.DarlingDaughtersSearch = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  const defaultRoutes = Object.freeze({
    home: 'index.html',
    services: 'services.html',
    ndis: 'ndis.html',
    ndisSupport: 'ndis-support.html',
    supportAtHome: 'support-at-home.html',
    personalCare: 'personal-care.html',
    communityAccess: 'community-access.html',
    supportCoordination: 'support-coordination.html',
    capacityBuilding: 'capacity-building.html',
    supportedLiving: 'supported-living.html',
    householdSupport: 'household-support.html',
    nursingCare: 'nursing-care.html',
    agedCare: 'in-home-aged-care.html',
    sda: 'sda-housing-partners.html',
    locations: 'locations.html',
    resources: 'resources.html',
    contact: 'contact.html',
    referral: 'referral.html'
  });

  const pageIndex = [
    { id: 'services', route: 'services', title: 'Our services', description: 'Browse approved home, aged care and NDIS service activities, then check the relevant funding pathway.', concepts: ['services', 'respite', 'transport', 'shopping', 'home-help', 'ndis', 'aged-care'], keywords: ['all services', 'care options', 'respite care', 'carer break', 'transport assistance', 'grocery shopping', 'shopping support'] },
    { id: 'ndis', route: 'ndis', title: 'NDIS support overview', description: 'Explore disability support pathways for daily living, community participation, skills, coordination and supported living.', concepts: ['ndis', 'disability', 'funding'], keywords: ['ndis plan', 'registered ndis provider', 'disability support', 'plan managed', 'self managed', 'ndia managed'] },
    { id: 'ndis-support', route: 'ndisSupport', title: 'Individual NDIS support', description: 'Assistance with personal routines, household tasks, appointments and community activities agreed with the participant.', concepts: ['ndis', 'direct-support', 'personal-care', 'home-help', 'appointments', 'community'], keywords: ['daily support', 'direct support', 'support worker', 'everyday assistance', 'individual support'] },
    { id: 'support-at-home', route: 'supportAtHome', title: 'Support at Home', description: 'Personal care, household assistance, transport, companionship or planned nursing according to assessed needs.', concepts: ['aged-care', 'home-help', 'personal-care', 'transport', 'companionship', 'respite', 'nursing'], keywords: ['help at home', 'mum at home', 'dad at home', 'older person', 'stay at home', 'carer support', 'break from caring'] },
    { id: 'personal-care', route: 'personalCare', title: 'Personal care', description: 'Respectful assistance with agreed personal routines, privacy, comfort and individual preferences.', concepts: ['personal-care', 'direct-support'], keywords: ['bathing', 'showering', 'dressing', 'grooming', 'hygiene', 'mobility', 'getting ready'] },
    { id: 'community-access', route: 'communityAccess', title: 'Community access', description: 'Planned support for appointments, shopping, interests, social connections and community activities.', concepts: ['community', 'appointments', 'shopping', 'transport', 'direct-support'], keywords: ['going out', 'grocery shopping', 'errands', 'appointments', 'social activities', 'recreation', 'community participation'] },
    { id: 'support-coordination', route: 'supportCoordination', title: 'Support coordination', description: 'Guidance to understand an NDIS plan, explore providers and organise supports around participant priorities.', concepts: ['support-coordination', 'ndis', 'planning'], keywords: ['understand my plan', 'find providers', 'organise providers', 'coordinate services', 'use my ndis plan'] },
    { id: 'capacity-building', route: 'capacityBuilding', title: 'Capacity building', description: 'Goal-focused support to practise everyday skills, strengthen routines and build confidence over time.', concepts: ['capacity-building', 'skills', 'ndis'], keywords: ['life skills', 'learn cooking', 'build confidence', 'practice skills', 'independence goals', 'budgeting'] },
    { id: 'supported-living', route: 'supportedLiving', title: 'Supported living', description: 'Individualised assistance with daily routines, household life and community participation in the person’s home.', concepts: ['supported-living', 'direct-support', 'ndis', 'home-help'], keywords: ['sil', 'supported independent living', 'daily tasks in shared living', 'support in my home', 'living arrangement'] },
    { id: 'household-support', route: 'householdSupport', title: 'Household support', description: 'Practical assistance with agreed cleaning, laundry, meals and everyday household tasks.', concepts: ['home-help', 'household', 'meals', 'direct-support'], keywords: ['cleaning', 'laundry', 'meal preparation', 'housework', 'tidying', 'dishes', 'linen'] },
    { id: 'nursing-care', route: 'nursingCare', title: 'Nursing care', description: 'Planned clinical care considered against assessed needs, clinical risks and required qualifications.', concepts: ['nursing', 'clinical'], keywords: ['nurse', 'nursing services', 'clinical care', 'health support', 'care plan', 'medical procedure'] },
    { id: 'aged-care', route: 'agedCare', title: 'In-home aged care', description: 'Personal and practical assistance around familiar routines, comfort, connection and independence at home.', concepts: ['aged-care', 'home-help', 'companionship', 'respite', 'appointments', 'shopping'], keywords: ['mum', 'mother', 'dad', 'father', 'parent', 'older person', 'elderly', 'carer break', 'shopping', 'stay independent'] },
    { id: 'sda', route: 'sda', title: 'SDA housing partners', description: 'Understand Specialist Disability Accommodation and why housing and day-to-day support are separate choices.', concepts: ['sda', 'housing', 'ndis'], keywords: ['specialist disability accommodation', 'accessible housing', 'housing provider', 'sda vs sil', 'sda and supported living'] },
    { id: 'locations', route: 'locations', title: 'Melbourne service areas', description: 'Explore the indicative Melbourne area guide and contact Darling Daughters to confirm current local availability.', concepts: ['locations', 'availability'], keywords: ['service area', 'suburb', 'melbourne', 'heidelberg heights', 'postcode', 'where do you work', 'coverage'] },
    { id: 'resources', route: 'resources', title: 'Resources and FAQs', description: 'Read approved guidance about services, funding, referrals and common questions.', concepts: ['information', 'faq', 'funding'], keywords: ['frequently asked questions', 'what happens next', 'private services', 'funding information'] },
    { id: 'contact', route: 'contact', title: 'Contact Darling Daughters', description: 'Ask about a service, current availability or the next step by phone, email or callback request.', concepts: ['contact', 'availability'], keywords: ['phone number', 'email', 'call back', 'speak to someone', 'ask a question', 'office'] },
    { id: 'referral', route: 'referral', title: 'Make an NDIS referral', description: 'Provide participant, plan, requested service and safety information to the NDIS intake team.', concepts: ['referral', 'ndis'], keywords: ['refer participant', 'referral form', 'support coordinator referral', 'ndis intake'] }
  ];

  const activityIndex = [
    { id: 'around-the-clock-care', route: 'services', anchor: 'around-the-clock-care', title: '24/7 Care Support', description: 'Flexible care support available around the clock to meet individual needs.', concepts: ['aged-care', 'direct-support', 'around-clock'], keywords: ['24 hour care', 'overnight support', 'all day support', 'continuous support'] },
    { id: 'respite-care', route: 'services', anchor: 'respite-care', title: 'Respite Care', description: 'Short-term support that gives family carers a break while their loved one continues to receive quality care.', concepts: ['respite', 'aged-care'], keywords: ['short term care', 'temporary care', 'carer relief', 'replacement care'] },
    { id: 'transport-assistance', route: 'services', anchor: 'transport-assistance', title: 'Transport Assistance', description: 'Safe and reliable transport to appointments, shopping, social events and community activities.', concepts: ['transport', 'appointments', 'shopping'], keywords: ['ride', 'lift', 'take mum', 'take dad', 'drive to the shops'] },
    { id: 'gardening-outdoor-maintenance', route: 'services', anchor: 'gardening-outdoor-maintenance', title: 'Gardening & Outdoor Maintenance', description: 'Support with gardening and yard maintenance to keep outdoor areas safe and tidy.', concepts: ['gardening', 'aged-care'], keywords: ['garden maintenance', 'yard work', 'mowing', 'lawn care', 'outdoor maintenance'] },
    { id: 'meal-assistance', route: 'services', anchor: 'meal-assistance', title: 'Meal Assistance', description: 'Help with meal preparation and access to nutritious meals.', concepts: ['meals', 'aged-care', 'direct-support'], keywords: ['prepare food', 'cook for me', 'cooking assistance', 'nutrition'] },
    { id: 'home-gardening-maintenance', route: 'services', anchor: 'home-gardening-maintenance', title: 'Home and Gardening Maintenance', description: 'Practical help with tidying, lawn care and small home or garden maintenance tasks.', concepts: ['gardening', 'home-help', 'household'], keywords: ['home maintenance', 'small maintenance tasks', 'house and garden', 'lawn care'] },
    { id: 'dementia-support', route: 'services', anchor: 'dementia-support', title: 'Dementia Support', description: 'Specialised support for people living with dementia, focused on safety, dignity and quality of life.', concepts: ['dementia', 'aged-care', 'direct-support'], keywords: ['memory loss', 'alzheimers', 'memory support', 'confusion'] },
    { id: 'social-connection', route: 'services', anchor: 'social-connection', title: 'Social Connection', description: 'Meaningful engagement and companionship to reduce isolation and support emotional wellbeing.', concepts: ['companionship', 'aged-care'], keywords: ['check in', 'spend time', 'social visit', 'loneliness', 'elderly neighbour'] },
    { id: 'accommodation-tenancy', route: 'services', anchor: 'accommodation-tenancy', title: 'Accommodation and Tenancy', description: 'Support to find and maintain suitable housing, understand tenancy requirements and build independent living skills.', concepts: ['housing', 'accommodation-tenancy', 'ndis'], keywords: ['accessible rental', 'wheelchair accessible rental', 'find a home', 'tenancy help', 'rental paperwork'] },
    { id: 'assistance-to-access', route: 'services', anchor: 'assistance-to-access', title: 'Assistance to Access Employment', description: 'Support to prepare for, find and sustain employment through confidence, workplace skills and suitable opportunities.', concepts: ['employment', 'capacity-building', 'ndis'], keywords: ['find a job', 'work skills', 'employment support', 'prepare for work'] },
    { id: 'assisting-travel-transport', route: 'services', anchor: 'assisting-travel-transport', title: 'Assisting Travel & Transport', description: 'Support to travel safely to appointments, work, community activities and other important engagements.', concepts: ['transport', 'community', 'ndis'], keywords: ['ndis transport', 'travel training', 'get to work', 'get to appointments'] },
    { id: 'community-social-civic', route: 'services', anchor: 'community-social-civic', title: 'Community, Social and Civic Activities', description: 'Support to take part in social, recreational and community activities that promote inclusion.', concepts: ['community', 'ndis'], keywords: ['social group', 'recreation', 'civic activities', 'make friends'] },
    { id: 'group-centre-activities', route: 'services', anchor: 'group-centre-activities', title: 'Group and Centre-Based Activities', description: 'Structured group and centre-based activities supporting social connection, skill development and engagement.', concepts: ['community', 'group-activities', 'skills', 'ndis'], keywords: ['group program', 'centre activities', 'structured group', 'activities with others'] },
    { id: 'hospital-discharge-transition', route: 'services', anchor: 'hospital-discharge-transition', title: 'Hospital Discharge & Transition Support', description: 'Support after hospital discharge to help participants transition safely into home or community living.', concepts: ['hospital-discharge', 'ndis', 'direct-support'], keywords: ['leaving hospital', 'after hospital', 'returning home from hospital', 'transition home'] }
  ];

  const searchIndex = Object.freeze([...pageIndex, ...activityIndex].map((record) => Object.freeze(record)));

  const conceptAliases = Object.freeze({
    'aged-care': ['aged care', 'home care', 'older person', 'elderly', 'senior', 'my mum', 'my mother', 'my dad', 'my father', 'my parent', 'mum at home', 'dad at home'],
    appointments: ['appointment', 'appointments', 'doctor visit', 'medical appointment', 'getting to appointments', 'going to appointments'],
    availability: ['availability', 'available', 'can you cover', 'do you service'],
    'capacity-building': ['capacity building', 'build skills', 'learn skills', 'practise skills', 'practice skills'],
    clinical: ['clinical', 'medical procedure', 'health procedure', 'medication support', 'medications', 'wound care', 'wound dressing', 'after surgery', 'post surgery'],
    community: ['community access', 'community participation', 'going out', 'social activity', 'social activities', 'outing'],
    companionship: ['companionship', 'company', 'social connection', 'lonely', 'isolation'],
    contact: ['contact', 'phone', 'email', 'call me', 'speak to someone'],
    'direct-support': ['support worker', 'direct support', 'hands on support', 'day to day support', 'daily support'],
    disability: ['disability', 'disabled person', 'participant'],
    faq: ['faq', 'frequently asked question', 'common question'],
    funding: ['funding', 'funded', 'pay for care', 'plan managed', 'self managed'],
    gardening: ['gardening', 'garden maintenance', 'yard maintenance', 'yard work', 'mowing', 'lawn care', 'outdoor maintenance'],
    'group-activities': ['group activities', 'group program', 'centre based activities', 'activities with others'],
    'home-help': ['help at home', 'home assistance', 'household help', 'daily help', 'help my mum', 'help my dad', 'stay at home'],
    'hospital-discharge': ['hospital discharge', 'leaving hospital', 'left hospital', 'after hospital', 'returning home from hospital'],
    household: ['household', 'housework', 'cleaning', 'laundry', 'tidying', 'dishes'],
    housing: ['housing', 'accommodation', 'home provider', 'tenancy', 'accessible home', 'accessible rental', 'wheelchair accessible rental'],
    'accommodation-tenancy': ['accommodation and tenancy', 'tenancy support', 'rental help', 'find a rental', 'find housing'],
    information: ['information', 'guide', 'explain', 'how does it work'],
    locations: ['location', 'locations', 'area', 'suburb', 'postcode', 'melbourne', 'heidelberg heights'],
    meals: ['meal', 'meals', 'cooking', 'meal preparation', 'food preparation'],
    ndis: ['ndis', 'ndia', 'ndis plan', 'participant'],
    nursing: ['nurse', 'nurses', 'nursing', 'nursing service', 'nursing services'],
    'personal-care': ['personal care', 'shower', 'showering', 'bathing', 'dressing', 'grooming', 'hygiene', 'getting ready'],
    planning: ['plan support', 'organise supports', 'provider options', 'choose providers', 'explain my plan', 'help with paperwork', 'paperwork'],
    referral: ['referral', 'refer', 'intake form'],
    respite: ['respite', 'carer break', 'break from caring', 'rest from caring', 'time off caring'],
    sda: ['sda', 'specialist disability accommodation', 'disability accommodation'],
    services: ['services', 'support options', 'what do you offer'],
    shopping: ['shopping', 'grocery', 'groceries', 'supermarket'],
    skills: ['skills', 'independence', 'learn to', 'teach me', 'practice', 'practise', 'manage money', 'budgeting'],
    'support-coordination': ['support coordination', 'support coordinator', 'coordinate my plan', 'understand my plan', 'explain my plan', 'choose providers', 'find providers'],
    'supported-living': ['supported living', 'supported independent living', 'sil', 'daily tasks in shared living', 'support where i live', 'daily help where i live'],
    transport: ['transport', 'travel', 'drive me', 'take me to', 'take mum to', 'take dad to', 'give me a lift', 'getting to', 'going to'],
    'around-clock': ['24 7 care', '24 hour care', 'around the clock', 'overnight support'],
    dementia: ['dementia', 'alzheimers', 'memory loss', 'memory support'],
    employment: ['employment', 'find a job', 'work skills', 'get a job'],
  });

  const stopWords = new Set(['a', 'about', 'am', 'an', 'and', 'are', 'at', 'be', 'can', 'could', 'do', 'does', 'for', 'from', 'get', 'help', 'i', 'in', 'is', 'it', 'me', 'my', 'of', 'offer', 'someone', 'the', 'to', 'we', 'what', 'with', 'you']);
  const emergencyPhrases = ['call an ambulance', 'medical emergency', 'immediate danger', 'life threatening', 'life-threatening', 'cannot breathe', "can't breathe", 'not breathing', 'unconscious', 'severe chest pain', 'urgent medical help'];

  const normalise = (value) => String(value || '').toLowerCase().normalize('NFKD').replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const tokenise = (value) => normalise(value).split(' ').filter((token) => token && !stopWords.has(token));

  function editDistance(left, right) {
    if (left === right) return 0;
    const previous = Array.from({ length: right.length + 1 }, (_, index) => index);
    for (let leftIndex = 1; leftIndex <= left.length; leftIndex += 1) {
      const current = [leftIndex];
      for (let rightIndex = 1; rightIndex <= right.length; rightIndex += 1) {
        current[rightIndex] = Math.min(
          current[rightIndex - 1] + 1,
          previous[rightIndex] + 1,
          previous[rightIndex - 1] + (left[leftIndex - 1] === right[rightIndex - 1] ? 0 : 1)
        );
      }
      previous.splice(0, previous.length, ...current);
    }
    return previous[right.length];
  }

  const fuzzyUnsafeTokens = new Set(['finding', 'funding', 'form', 'from', 'home', 'some']);
  const tokenMatches = (queryToken, candidateToken) => {
    if (queryToken === candidateToken) return true;
    if (queryToken.length >= 4 && candidateToken.startsWith(queryToken)) return true;
    if (candidateToken.length >= 4 && queryToken.startsWith(candidateToken)) return true;
    if (fuzzyUnsafeTokens.has(queryToken) || fuzzyUnsafeTokens.has(candidateToken)) return false;
    if (queryToken.slice(0, 2) !== candidateToken.slice(0, 2)) return false;
    const allowedDistance = Math.min(queryToken.length, candidateToken.length) >= 7 ? 2 : 1;
    return Math.min(queryToken.length, candidateToken.length) >= 5 && editDistance(queryToken, candidateToken) <= allowedDistance;
  };

  function conceptsFor(query) {
    const normalisedQuery = normalise(query);
    const queryTokens = tokenise(query);
    const matches = new Set();
    Object.entries(conceptAliases).forEach(([concept, aliases]) => {
      if (aliases.some((alias) => {
        const normalisedAlias = normalise(alias);
        if (normalisedQuery.includes(normalisedAlias)) return true;
        if (!normalisedAlias.includes(' ')) return queryTokens.some((token) => tokenMatches(token, normalisedAlias));
        const aliasTokens = tokenise(normalisedAlias);
        return aliasTokens.length > 1 && aliasTokens.every((aliasToken) => queryTokens.some((queryToken) => tokenMatches(queryToken, aliasToken)));
      })) matches.add(concept);
    });
    return matches;
  }

  function querySignals(query) {
    const normalisedQuery = normalise(query);
    const excludedConcepts = new Set();
    const exclusionPattern = /(?:\bnot\b|\bwithout\b|\bexcept\b|\bno\b|\bdont need\b|\bdo not need\b)\s+(?:any\s+)?([a-z0-9 ]{2,45})/g;
    let exclusion;
    while ((exclusion = exclusionPattern.exec(normalisedQuery))) {
      const fragment = exclusion[1].split(/\b(?:but|and|or|because|just|only)\b/)[0].trim();
      conceptsFor(fragment).forEach((concept) => excludedConcepts.add(concept));
    }
    const matchedConcepts = conceptsFor(query);
    excludedConcepts.forEach((concept) => matchedConcepts.delete(concept));
    if (/\bwound (?:care|dressing)\b/.test(normalisedQuery)) matchedConcepts.delete('personal-care');
    return { matchedConcepts, excludedConcepts };
  }

  const isEmergencyQuery = (query) => {
    const normalisedQuery = normalise(query);
    return emergencyPhrases.some((phrase) => normalisedQuery.includes(normalise(phrase)));
  };

  function scoreRecord(record, query, matchedConcepts, excludedConcepts) {
    const normalisedQuery = normalise(query);
    const queryTokens = tokenise(query);
    const title = normalise(record.title);
    const searchable = normalise([record.title, record.description, ...record.keywords].join(' '));
    const candidateTokens = tokenise(searchable);
    let score = 0;
    let evidence = 0;

    if (normalisedQuery.length >= 3 && title.includes(normalisedQuery)) { score += 24; evidence += 2; }
    if (normalisedQuery.length >= 5 && searchable.includes(normalisedQuery)) { score += 14; evidence += 2; }

    matchedConcepts.forEach((concept) => {
      if (record.concepts.includes(concept)) { score += 11; evidence += 1; }
    });

    excludedConcepts.forEach((concept) => {
      if (record.concepts.includes(concept)) score -= 40;
    });

    queryTokens.forEach((queryToken) => {
      if (tokenise(title).some((candidate) => tokenMatches(queryToken, candidate))) { score += 5; evidence += 1; return; }
      if (candidateTokens.some((candidate) => tokenMatches(queryToken, candidate))) { score += 2; evidence += 1; }
    });

    if (matchedConcepts.has('nursing') && !record.concepts.includes('nursing') && !record.concepts.includes('clinical')) score -= 9;
    if (matchedConcepts.has('support-coordination') && record.concepts.includes('direct-support')) score -= 5;
    if (matchedConcepts.has('sda') && !record.concepts.includes('sda') && record.id !== 'supported-living') score -= 7;
    if (matchedConcepts.has('aged-care') && record.concepts.includes('ndis') && !record.concepts.includes('aged-care')) score -= 6;
    if (matchedConcepts.has('ndis') && record.concepts.includes('aged-care') && !record.concepts.includes('ndis')) score -= 6;
    if (record.id === 'services' && [...matchedConcepts].some((concept) => !['services', 'funding'].includes(concept))) score -= 7;
    if (matchedConcepts.has('skills') && record.id === 'household-support') score -= 5;
    if (matchedConcepts.has('hospital-discharge') && !record.concepts.includes('hospital-discharge')) score -= 5;

    return { score, evidence };
  }

  const conceptLabels = Object.freeze({
    'accommodation-tenancy': 'housing or tenancy support', 'aged-care': 'care for an older person', appointments: 'appointments',
    'around-clock': 'around-the-clock support', 'capacity-building': 'building skills', clinical: 'clinical support', community: 'community participation',
    companionship: 'companionship', dementia: 'dementia support', employment: 'employment support', gardening: 'garden or yard help',
    'group-activities': 'group activities', 'home-help': 'help at home', 'hospital-discharge': 'support after hospital', household: 'household tasks',
    housing: 'housing', meals: 'meals or cooking', nursing: 'nursing', 'personal-care': 'personal routines', planning: 'planning or paperwork',
    respite: 'a carer break', shopping: 'shopping', skills: 'learning practical skills', 'support-coordination': 'understanding a plan and choosing providers',
    'supported-living': 'support where you live', transport: 'transport'
  });

  function reasonFor(record, matchedConcepts, confidence) {
    const labels = record.concepts.filter((concept) => matchedConcepts.has(concept) && conceptLabels[concept]).map((concept) => conceptLabels[concept]).slice(0, 2);
    if (labels.length) return `${confidence === 'related' ? 'Related to' : 'Matches'} your request for ${labels.join(' and ')}.`;
    return confidence === 'related' ? 'This is the closest approved website information we found.' : 'The wording closely matches this website page.';
  }

  function search(query, options = {}) {
    const cleanQuery = normalise(query);
    if (!cleanQuery) return { type: 'empty', query: '', results: [] };
    if (isEmergencyQuery(query)) return { type: 'emergency', query: String(query), results: [] };

    const routes = { ...defaultRoutes, ...(options.routes || {}) };
    const { matchedConcepts, excludedConcepts } = querySignals(query);
    const ranked = searchIndex.map((record) => ({ record, ...scoreRecord(record, query, matchedConcepts, excludedConcepts) }))
      .filter((item) => item.score >= 7 && item.evidence >= 1)
      .sort((left, right) => right.score - left.score || left.record.title.localeCompare(right.record.title));

    if (!ranked.length) return { type: 'none', query: String(query), results: [] };
    const bestScore = ranked[0].score;
    const responseType = bestScore >= 15 ? 'results' : 'related';
    const confidence = responseType === 'related' ? 'related' : bestScore >= 24 ? 'strong' : 'close';
    const seenUrls = new Set();
    const results = ranked.filter((item) => item.score >= Math.max(7, bestScore - 12)).map(({ record, score }) => ({
      id: record.id,
      title: record.title,
      description: record.description,
      url: `${routes[record.route] || ''}${record.anchor ? `#${record.anchor}` : ''}`,
      score,
      confidence,
      reason: reasonFor(record, matchedConcepts, confidence)
    })).filter((result) => {
      if (!result.url.trim() || seenUrls.has(result.url)) return false;
      seenUrls.add(result.url);
      return true;
    }).slice(0, 4);
    return results.length ? { type: responseType, query: String(query), confidence, results } : { type: 'none', query: String(query), results: [] };
  }

  function createMarkup() {
    return `<button class="search-assistant-launcher" type="button" data-search-launcher aria-expanded="false" aria-controls="search-assistant-panel"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.6"></circle><path d="m16 16 4.2 4.2"></path></svg><span>Find support</span></button>
      <section id="search-assistant-panel" class="search-assistant-panel" data-search-panel aria-labelledby="search-assistant-title" hidden>
        <header class="search-assistant-header"><div><p>Website search</p><h2 id="search-assistant-title">Find the right support</h2></div><button class="search-assistant-close" type="button" data-search-close aria-label="Close website search"><span aria-hidden="true">×</span></button></header>
        <div class="search-assistant-body"><p class="search-assistant-intro">Search approved Darling Daughters website information. This is a website search tool, not a live chat or AI chatbot.</p>
          <form class="search-assistant-form" data-search-form role="search"><label for="search-assistant-query">What would you like help finding?</label><div><input id="search-assistant-query" data-search-input type="search" autocomplete="off" maxlength="180" placeholder="For example, help at home"><button type="submit">Search</button></div></form>
          <div class="search-assistant-suggestions" data-search-suggestions><p>Try a common question</p>
            <button type="button" data-search-suggestion>Can someone help my mum at home?</button>
            <button type="button" data-search-suggestion>Do you help with grocery shopping?</button>
            <button type="button" data-search-suggestion>Can I get assistance going to appointments?</button>
            <button type="button" data-search-suggestion>What is the difference between SDA and supported living?</button>
          </div>
          <div class="search-assistant-status sr-only" data-search-status role="status" aria-live="polite"></div>
          <div class="search-assistant-results" data-search-results></div>
          <p class="search-assistant-note">Results provide general website information and do not confirm eligibility, funding, clinical suitability or service availability.</p>
        </div>
      </section>`;
  }

  function init(options = {}) {
    if (typeof document === 'undefined') return null;
    const mount = options.mount || document.querySelector('[data-search-assistant]');
    if (!mount || mount.dataset.searchReady === 'true') return null;
    const config = { ...(window.DarlingDaughtersSearchConfig || {}), ...options };
    const routes = { ...defaultRoutes, ...(config.routes || {}) };
    mount.classList.add('search-assistant');
    mount.innerHTML = createMarkup();
    mount.dataset.searchReady = 'true';
    document.body.classList.add('has-search-assistant');

    const launcher = mount.querySelector('[data-search-launcher]');
    const panel = mount.querySelector('[data-search-panel]');
    const closeButton = mount.querySelector('[data-search-close]');
    const form = mount.querySelector('[data-search-form]');
    const input = mount.querySelector('[data-search-input]');
    const suggestions = mount.querySelector('[data-search-suggestions]');
    const results = mount.querySelector('[data-search-results]');
    const status = mount.querySelector('[data-search-status]');

    const close = (returnFocus = true) => {
      const wasOpen = !panel.hidden;
      panel.hidden = true;
      launcher.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('search-assistant-open');
      if (returnFocus) launcher.focus();
      if (wasOpen) document.dispatchEvent(new CustomEvent('dd:search-close'));
    };
    const open = () => {
      const menuButton = document.querySelector('[data-dd-menu-toggle]');
      const navigation = document.querySelector('[data-dd-navigation]');
      menuButton?.setAttribute('aria-expanded', 'false');
      navigation?.classList.remove('is-open');
      panel.hidden = false;
      launcher.setAttribute('aria-expanded', 'true');
      document.body.classList.add('search-assistant-open');
      document.dispatchEvent(new CustomEvent('dd:search-open'));
      input.focus();
    };

    const resultLink = (item) => `<a class="search-assistant-result" href="${item.url}"><span><strong>${item.title}</strong><small>${item.description}</small><em>${item.reason}</em></span><b aria-hidden="true">→</b></a>`;
    const render = (query) => {
      const response = search(query, { routes });
      suggestions.hidden = response.type !== 'empty';
      if (response.type === 'empty') {
        results.innerHTML = '';
        status.textContent = '';
        return;
      }
      if (response.type === 'emergency') {
        results.innerHTML = `<div class="search-assistant-message search-assistant-emergency"><strong>For immediate danger or a medical emergency</strong><p>Call Triple Zero (000). This website search is not an emergency service.</p><a href="tel:000">Call 000</a><a href="${routes.contact}">Read contact guidance</a></div>`;
        status.textContent = 'Emergency guidance shown.';
        return;
      }
      if (response.type === 'none') {
        results.innerHTML = `<div class="search-assistant-message"><strong>We could not find a close website match.</strong><p>Try a service name, task or funding pathway, or contact Darling Daughters for help finding the right page.</p><a href="${routes.contact}">Contact our team</a><a href="tel:1800244449">Call 1800 244 449</a></div>`;
        status.textContent = 'No close website matches found.';
        return;
      }
      const related = response.type === 'related';
      results.innerHTML = `<p class="search-assistant-result-heading">${related ? 'Related services and information' : 'Most relevant website pages'}</p>${related ? '<p class="search-assistant-related-note">We did not find an exact service name, but these approved options may be relevant.</p>' : ''}${response.results.map(resultLink).join('')}`;
      status.textContent = `${response.results.length} ${related ? 'related' : 'relevant'} website ${response.results.length === 1 ? 'page' : 'pages'} found.`;
    };

    launcher.addEventListener('click', () => panel.hidden ? open() : close());
    closeButton.addEventListener('click', () => close());
    form.addEventListener('submit', (event) => { event.preventDefault(); render(input.value); });
    input.addEventListener('input', () => { if (!input.value.trim()) render(''); });
    mount.querySelectorAll('[data-search-suggestion]').forEach((button) => button.addEventListener('click', () => {
      input.value = button.textContent.trim();
      render(input.value);
      input.focus();
    }));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !panel.hidden) close();
    });
    document.querySelector('[data-dd-menu-toggle]')?.addEventListener('click', () => {
      if (!panel.hidden) close(false);
    });
    const instance = { close, open, search: (query) => search(query, { routes }) };
    window.DarlingDaughtersSearchInstance = instance;
    return instance;
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => init(), { once: true });
    else init();
  }

  return { defaultRoutes, searchIndex, normalise, conceptsFor, querySignals, isEmergencyQuery, search, init };
});