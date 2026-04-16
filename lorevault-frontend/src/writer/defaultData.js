/**
 * Generates a unique identifier string with a prefix.
 * Same implementation as in model.js -- duplicated here so defaultData
 * has no dependency on model.js (avoids circular imports).
 *
 * @param {string} prefix - Label like 'book', 'arc', 'ch', 'page'.
 * @returns {string} A unique ID string.
 */
function id(prefix) {
  const uuid = window.crypto?.randomUUID?.();
  return uuid ? `${prefix}_${uuid}` : `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

/**
 * Returns the initial demo state used when no saved data exists.
 *
 * The demo includes one book ("Project Indigo") with one arc, two chapters,
 * and sample prose so the app has content on first launch. Every ID is
 * generated fresh so there are no collisions if the user exports and
 * re-imports later.
 *
 * @returns {Object} A complete writer state with version, books[], and selection.
 */
export function createDefaultWriterState() {
  const page1Id = id('page');
  const page2Id = id('page');
  const chapter1Id = id('ch');
  const chapter2Id = id('ch');
  const arc1Id = id('arc');
  const book1Id = id('book');

  return {
    version: 1,
    updatedAt: Date.now(),
    books: [
      {
        id: book1Id,
        title: 'Project Indigo',
        blurb: 'A story set in the neon-lit streets and hidden alleys of Las Vegas City.',
        bible: {
          characters: [
            {
              id: id('bib'), name: 'Mara Vel', role: 'Investigative Archivist',
              affiliation: ['Sky Archive'], tags: ['curious', 'methodical', 'streetwise'],
              bio: 'Mara cross-references forbidden shipping manifests with public records\u2014quietly rewriting the city\u2019s official memory.',
              quote: 'Truth is just evidence someone didn\u2019t burn fast enough.'
            },
            {
              id: id('bib'), name: 'Jax Kerrin', role: 'Night Market Broker',
              affiliation: ['Old Quay'], tags: ['charming', 'dangerous', 'loyal'],
              bio: 'Jax can acquire anything with a story attached\u2014especially stories you wish stayed buried.',
              quote: 'Everything has a price. Most people just hate paying it.'
            },
            {
              id: id('bib'), name: 'Dr. Sana Ryu', role: 'Clinic Founder',
              affiliation: ['Emberline Clinics'], tags: ['compassionate', 'stubborn', 'brilliant'],
              bio: 'Sana treats the people the towers ignore\u2014and keeps a ledger of names the city pretends don\u2019t exist.'
            }
          ],
          city: [
            {
              id: id('bib'), name: 'Aurelia City',
              tagline: 'A city of glass towers, old stone, and hidden bargains.',
              overview: 'Aurelia is the beating heart of the coast\u2014part trade hub, part political theater.',
              population: '3.2M (metro)', districts: '9 major districts',
              knownFor: 'Skybridges, night markets, civic duels',
              vibe: 'Elegant, competitive, slightly haunted'
            }
          ],
          neighborhoods: [
            {
              id: id('bib'), name: 'Lantern Row', district: 'Old Quay',
              vibe: 'Warm lights, wet cobblestones, and watchful smiles.',
              knownFor: ['night markets', 'hidden speakeasies', 'boat-to-door deliveries']
            },
            {
              id: id('bib'), name: 'Atrium Belt', district: 'Glassward',
              vibe: 'Clean lines, guarded entrances, and quiet panic.',
              knownFor: ['corporate atriums', 'skybridges', 'private security']
            }
          ],
          storylines: [
            {
              id: id('bib'), title: 'The Missing Ink', status: 'Draft',
              logline: 'A set of documents vanish from the Sky Archive\u2014then start appearing as tattoos on strangers.',
              themes: ['memory', 'identity', 'consent'],
              keyCharacters: ['mara-vel', 'jax-kerrin']
            },
            {
              id: id('bib'), title: 'The Tide That Bargains', status: 'Outline',
              logline: 'The sea begins returning objects that were never lost\u2014and asking for something back.',
              themes: ['debt', 'community', 'myth'],
              keyCharacters: ['dr-sana-ryu']
            }
          ],
          timeline: [
            { id: id('bib'), year: 0, title: 'Unification Day', summary: 'The districts sign the Accord; the council forms under strict public rituals.' },
            { id: id('bib'), year: 17, title: 'The Cinder Fire', summary: 'A citywide blaze reshapes Old Quay; the Cinder Steps become a memorial.' },
            { id: id('bib'), year: 42, title: 'Sky Archive Completed', summary: 'Aurelia inaugurates the suspended ring library, promising "history without locks."' }
          ],
          factions: [
            { id: id('bib'), name: 'Council of Nine', summary: 'District representatives who trade policy for leverage.' },
            { id: id('bib'), name: 'Quay Couriers', summary: 'An informal courier network that can deliver to places that "don\u2019t exist."' }
          ],
          artifacts: [
            { id: id('bib'), name: 'The Inkstone', summary: 'A palm-sized stone that copies writing\u2014but changes one detail each time.' }
          ],
          glossary: [
            { id: id('bib'), term: 'Favor-Debt', definition: 'A social contract in Aurelia recorded through witnesses, not paperwork\u2014harder to prove, harder to escape.' }
          ],
          tensions: [
            { id: id('bib'), text: 'District councils are quietly stockpiling favors and evidence.' },
            { id: id('bib'), text: 'A black-market courier network is moving "impossible" items.' },
            { id: id('bib'), text: 'The tide has been arriving early\u2026 and leaving late.' }
          ]
        },
        arcs: [
          {
            id: arc1Id,
            title: 'Arc I — The End',
            summary: 'A newcomer arrives in Las Vegas and discovers that the city trades in secrets more than coin.',
            chapters: [
              {
                id: chapter1Id,
                title: 'Chapter 1 — Arrival',
                order: 1,
                pages: [
                  {
                    id: page1Id,
                    title: 'Page 1',
                    content:
                      '<p>His first breath of the city was redolent of burnt rubber and salt air, a thick scent that clung to him as he stepped off the overnight rail. Aurelia loomed in the morning haze, swollen with promise and threat\u2014an expanse of glass towers, old stone, and neon dreams bigger and brassier than he\u2019d imagined.</p>' +
                      '<p>Jeremy, twenty-two and parched for opportunity, squinted at the mirage of glittering signs, the sizzle of streets his map had no names for, and felt the tremor of danger disguised as luck beneath his skin. Somewhere amidst the chaos, a meeting waited\u2014a chance to untether himself from the slow pull of his hometown and become someone the city would remember.</p>' +
                      '<p>He adjusted the strap of his bag and stepped into the crowd.</p>',
                    updatedAt: Date.now()
                  }
                ]
              },
              {
                id: chapter2Id,
                title: 'Chapter 2 — Lantern Row',
                order: 2,
                pages: [
                  {
                    id: page2Id,
                    title: 'Page 1',
                    content:
                      '<p>Lantern Row lived up to its name only after dark. By day it was an unremarkable lane of shuttered shop fronts and drowsy cats. But Jeremy had been told to come at dusk, and dusk was when the lanterns flickered on\u2014hundreds of them, amber and rose, strung between rooftops like a conspiracy of fireflies.</p>' +
                      '<p>He found the address scratched onto a napkin in his pocket: <em>14 Candle Alley, second bell</em>. The door was unmarked. He knocked twice.</p>',
                    updatedAt: Date.now()
                  }
                ]
              }
            ]
          }
        ]
      }
    ],
    selection: {
      bookId: book1Id,
      arcId: arc1Id,
      chapterId: chapter1Id,
      pageId: page1Id
    }
  };
}
