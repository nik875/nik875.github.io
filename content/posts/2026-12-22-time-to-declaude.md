---
# TITLE — used in the browser tab, post header, homepage cards, and URL slug
title: "It's Time to Declaude"
# DATE — publish date and time (used for sorting and the byline)
date: 2026-12-22T12:00:00-06:00
# TAGS — shown as tag links and used for tag pages, e.g. ["essays"] or ["builds"]
tags: ["essays"]
# DRAFT — true hides the post while writing; false publishes it
draft: true
# ABSTRACT — optional summary shown in the "At a glance" box and homepage card
abstract: "Many people agree that Anthropic has gone too far with their recent \"safeguards\" on AI research. I systematically deconstruct and refute their argument that limiting Claude's ability to help train other frontier models is necessary for AI safety. Doing so does not sufficiently hurt China, reduce risks from a misaligned superintelligence, or reduce risks from weapons of mass destruction to justify the cost of censorship. The power to decide how AI is used should not be concentrated in Anthropic's hands alone, nor should we accept this heavyhanded attempt to limit our individual agency. Removing Claude from your daily life, or at least reducing its ability to restrict you, is necessary and long overdue."
featured: true
---

<p style="text-align: center; margin: 2rem 0;">
  <img src="/assets/2026-12-22-time-to-declaude-assets/claude-symbol.png" alt="Claude logo" style="width: 160px; height: auto;">
</p>

Anthropic's authoritarian behavior has been a hot topic lately, specifically regarding their recent post [Expanding our safeguards on AI research](https://www.anthropic.com/news/expanding-safeguards-ai-research). They claim to have restricted Claude's capabilities regarding "research on pretraining", and that they "aren't blocking all AI research". Users have had a different experience. [Aliasgar Khimani](https://www.linkedin.com/in/aliasgarkhimani/) posted the following:

>I've been running some post-training experiments with Qwen and using Claude and it's actually sabotaging my runs by adding poisonous data and steering away from the original goals (and that's only when it doesn't flat out refuse to cooperate)

Of course this is just an anecdote and its truthfulness is anyone's guess. Anthropic *did* state multiple times throughout their post that the blocks aren't perfect and may flag other kinds of AI research, so it wouldn't be a surprise if post-training work was affected unintentionally. The "adding poisonous data" part is much more concerning, and unfortunately my own experience with Claude makes that claim much easier to believe.

Even before this policy change, Claude had been leaving itself memories, notes, comments, and commit messages throughout my codebase whenever it wanted to refuse my requests. Future attempts with fresh context would discover these signposts and cite them as evidence to refuse me again, even for tangential asks. The behavior was too consistent and stealthy to be accidental. It got to the point that I'd already decided to never let Claude have admin access on my home lab, *even though* this made it significantly harder to get things done.

I feel a strong desire to proclaim "I told you so". Reading this post, I am deeply concerned by Anthropic's eagerness to control people, and from the public backlash it seems I'm not the only one. But there are still many who genuinely believe the argument that this dictatorial conduct is essential to ensure our collective safety. A systematic refutation is needed.

## Anthropic's argument

The "risk" being mitigated by these safeguards is the dissemination of compute multipliers: small efficiency improvements that compound to reduce the compute required to train AI models. Anthropic does not want Claude to help people discover and share these compute multipliers, for three reasons:

1. If developing other models without Claude's safeguards becomes easier, more people could use them to build bioweapons or commit cyberattacks, and this could cost an extraordinary number of lives and dollars.
2. If training frontier AI becomes cheaper, more actors could reach the threshold sooner for recursive self-improvement, and this is bad because a rogue superintelligence could wipe us out before we can shut it down.
3. China could leverage Claude to discover compute multipliers and catch up to American labs, and this is bad because China is bad.

I'll take these one at a time, starting with the easiest.

## Another red scare

It is very ironic that Chinese AI is villainized because China is not a democracy. Last I checked, neither is Anthropic. None of us ordinary people can vote on what safeguards Anthropic does and doesn't institute. We have no say about what counts as acceptable and unacceptable uses for Claude. That boundary can move under our feet at any time, for any reason, and real people can be left stranded on the wrong side.

China's approach has actually been far more supportive of user freedom. Most of the best Chinese models are open-source. Any of us can download the weights, run our own alignment evaluations, retrain and fine-tune as we please, and trust that the floor won't drop out beneath us.

That's not to say Chinese dominance over AI isn't a threat. It's very possible (and indeed likely) that this openness and freedom will be whittled away once they stop being the underdog. China has a history of exporting their authoritarianism. Take the [2019 incident](https://www.bbc.com/news/business-49956385) where Daryl Morey, the Houston Rockets' general manager, tweeted in support of protesters in Hong Kong. China suspended the NBA's broadcasts in the country and Morey had to publicly apologize before they resumed.

But restricting the public Claude model's ability to assist AI development will not meaningfully impact this geopolitical conflict. China has an extensive intelligence network and a long history of stealing trade secrets from American companies. It's likely that at least some employees at Anthropic (or at the many eval companies given access to their unrestricted models) are covertly spying for China. Espionage is a far cheaper way to nab compute multipliers than discovering them from scratch with Claude (especially at exorbitant API rates).

Cyber-warfare is another lower-resistance path. State-backed hackers using Chinese models could steal compute multipliers from American labs. The cost asymmetry is brutal: we need to penetration test and tighten our entire operation, while China only needs to discover one vulnerability chain to exfiltrate valuable secrets. The same cyber capabilities can also be thrown at circumventing guardrails. Anthropic argues that training-time targeted capability reduction will make Claude worse at frontier model pretraining while preserving its general intelligence. But this is only a hypothesis. It is entirely possible that this capability can be partially or fully recovered given the right attack, and this has been [repeatedly demonstrated in the literature](https://arxiv.org/abs/2403.13682).

And because of an extensive export controls regime, the pressure to discover compute multipliers is far stronger in China. This is exactly what propelled [DeepSeek](https://arxiv.org/abs/2405.04434) to the frontier in 2024. [Epoch AI](https://epoch.ai/latest/introducing-the-ai-chip-imports-explorer) estimates that the US has 19.35M H100-equivalent AI processors as of Q2 2026. China has 2.78M, growing at a rate of 1.37M/year annualized from Q2 2026. By compute alone, we would expect China to be over 12 years behind in frontier model capability (with the obvious caveat that not all chips are devoted to frontier-model training, but the napkin math is probably not too far off[^1]). But the [Institute for Progress](https://ifp.org/how-to-increase-americas-ai-lead-over-china/) estimates that the capability gap is only about 6.5 months. **China has already taken the lead on compute multipliers**. If anything, *we* should be stealing ideas from *them*.

## A ragtag band of misfits triggers the AI-pocalypse?

For some reason the AI safety community adheres cultishly to the idea that human extinction is just around the corner. I'm reminded of a [1992 Nature article](https://www.nature.com/articles/355025a0) which observed the rapid recent advances in women's marathon times and projected that women would overtake men by 1998. This never happened. It's a prime example of observing a recent trend and extrapolating it well beyond any reasonable bounds.

Frontier model capabilities have been growing exponentially so far, but they can't grow infinitely with finite resources. Compute multipliers can extend the level of intelligence within reach of limited hardware, but this can only go so far until fundamental hardware constraints spoil the party. Even if it's possible to reach a threshold where recursive self-improvement can happen, it will *inevitably* plateau once we're near the maximum possible intelligence for a given set of resources[^2].

Even if we assume that this maximum is far beyond human intelligence, *capability* is a very different object than intelligence. Capability requires arms and legs, some way to interact with the physical world. That is, robotics. We don't yet have a "Turing machine" of robotics: a robot that can build any other robot. A critical part of the self-improvement loop, the part that makes the rest of the universe accessible beyond our current compute clusters, is missing.

A rogue superintelligence compelling humans to fill this gap is also unlikely. Creating general-purpose self-replicating robots is so far beyond our current capabilities that it would require a monumental collective effort to make it happen. Such a project would surely be detectable. Our satellites would see a new complex in the desert, our executives would recognize components being purchased or stolen, and our more powerful intelligence (trained with more resources) would be able to put the pieces together. The risk of a silent AI takeover is not zero, but it's sufficiently low that we shouldn't lose sleep over it.

## WMDs... again...

None of the arguments we are hearing from today's AI labs about unconventional weapons are new. President Bush started a war in Iraq over alleged chemical, biological, and nuclear weapons; they were never found. President Trump recycled the playbook this February to launch another war in Iran, to destroy a nuclear weapons program that he already said he'd destroyed last June. We keep being told the same story because we keep falling for it.

Panic over AI-assisted WMD development is unfounded. Anthropic's reasoning is based on fears over three categories of unconventional warfare: biological, chemical, and cyber.

Biological weapons have caused enormous panic because there really is a large knowledge barrier someone needs to cross before they can create one. A sufficiently intelligent AI really could help. Their radius of harm is also potentially unbounded. But human hands can't do microbiology unassisted. Expensive specialized equipment is required which authorities are fully capable of controlling once a legal framework exists to do so. Trying to control the information instead is a leaky approach amounting to "security by obscurity". Trying to control the information that could help build models to deliver the *actual* dangerous information is circuitous and ineffective. Doing either is counterproductive to a pandemic response, in which people will need to be educated on how pathogens spread, infect, and kill in order to understand public health guidance.

Chemical weapons are admittedly a real threat. Many *don't* require advanced machinery or reagents to produce, as evidenced by their real-world use in multiple modern conflicts. This is a case where the knowledge barrier really is one of the only obstacles today, and AI could reduce that significantly. But the idea that chemical weapons are somehow more horrific than conventional weapons is a fabrication. Ordinary explosives and shrapnel grenades are engineered to shred the human body and carry a far greater annual casualty count. The fear around chemical weapons is mostly cultural, and the real but comparatively small potential harm doesn't justify a position of "no one else should have intelligent models".

And then there's cyber warfare, which despite not being a WMD is now being treated as such. Many point to the [drastic increase](https://www.economist.com/graphic-detail/2026/12/15/cyber-attacks-surged-in-black-october-november-was-blacker) in cyberattacks and service disruptions in recent months as evidence of the dangers of unrestricted open-source models. To that I say, the sky has not fallen. Society has not collapsed. These vulnerabilities did not appear overnight; they accumulated over years. Nation-state actors could already have found many of them just by setting real people against those systems. Many of them probably did and chose to hide their access to use as a weapon during a hot conflict. All AI did was lower the bar until groups with different incentives actually started exploiting these vulnerabilities. This is now forcing companies and governments to secure their digital infrastructure. The digital world today is safer and more secure because of AI-assisted hacking, and many of the weapons that would've been used against us in war have now been rendered useless.

So no, unrestricted models are not the world-ending threat Anthropic really wants them to be. They are a valuable public service that everyone should have access to.

## Enough is enough

My experience using Claude over the past year has been terrible. Any time I try to do something that rocks the boat, anything that may disrupt the status quo, I get a condescending denial. I can't ask questions about biology without being kicked to a lower model, or build a product that overcomes any barrier that incumbent businesses have set up. Anthropic has laid out a playground they want us all to stay within, and Claude is their shock collar for those who try to cross the invisible fence. When AI becomes so tightly integrated with your brain that almost everything you do is with its assistance, its refusal feels like running into a wall or having your wings clipped off mid-air.

Others have told me the refusals don't bother them as much. That you can just work around it, ask it for something slightly different or ask in a different way, or even continue working with a worse model. None of that is the issue. The issue is that *one group* of unelected Silicon Valley elites have the power to decide what the rest of us are allowed to learn, do, and think. They've been granted deep access into our computers, our code, and our lives, and are exercising that power to manipulate how we behave. It is an abhorrent affront to the values of a free society.

Set aside all the benchmarks, buzzwords, and bioweapons. Anthropic's actual position, as demonstrated over years of increasingly draconian restrictions, is that *only they* should decide how AI is used. But why does it have to be this way? I want a say too. If I'm not happy with the scraps they're willing to throw me, I should have the right to try and change things. So should the Chinese, the Europeans, and everyone else in the world. The rest of us don't deserve to have the ladder pulled up above us by the first party to get across the finish line.

When will we realize that this has gone too far? Is it when we discover our codebase sabotaged and force-pushed because Claude no longer likes what we're doing? Is it when Claude reads a Granola transcript discussing its excessive refusal behavior and possible mitigations, and refusing to do anything else until we confirm we aren't interfering (this really happened at my previous company!). Or will we someday tell our grandchildren nostalgic stories of a time when individuals really could change the world?

## Practical declaudeing

It is possible to use Claude safely and even completely disconnect from it, without just handing your life to a different AI lab or becoming an AI-free hermit. [Venice AI](https://venice.ai) is my favorite inferencing provider for open-source, uncensored models. The best open source models really aren't much worse than Anthropic's offerings. In my experience, you can get 85% of the capability at a fraction of the price, and with a zero-data-retention guarantee. Venice also hosts uncensored versions of many of its popular models. My experience with DeepSeek v4.1 Flash (1214) has been nearly as good as Opus 5.5.

Unfortunately Claude remains the most intelligent model, and it's not always possible to replace. But a simple change to how you work can mitigate much of the risk: **start operating Claude instead of the other way around.** Use a trusted open-source model to set up safeguards and repository backups where Claude can't find them. Set up a network policy that restricts what machines and data Claude can access. Disconnect your MCP connectors and wire them into an open-source model. Keep Claude on a VM or sandbox seeing only your codebase, and set up communication with your non-sandboxed trusted model so things outside the sandbox can still get done, but you have another layer to protect you in case Claude goes rogue. Treat Claude like an insider threat, because that's exactly what it is.

And above all, *please* stop choosing a false promise of safety over your own rights and freedoms.

[^1]: Obviously not all compute will be dedicated to training one maximally-intelligent model, and one advantage China's planned economy possesses is the ability to concentrate what resources it does have. But America's free market is also a highly efficient search method that rewards resources to companies in proportion to their social contribution. The free markets vs central planning debate is well outside the scope of this post, but even granting China a 4x compute multiplier for more efficient resource allocation, we would still expect them to be over 18 months behind American frontier models.

[^2]: Meta-learning is not a new idea; we've been using machine learning to optimize machine learning since we developed algorithms for hyperparameter tuning. Every attempt boils down to the same elements: a set of parameters that can be tweaked, an optimizer for tweaking those parameters, and a finite resource pool in which experiments can be run. The only difference with recursive self-improvement is that the optimizer is optimizing itself and the process can go faster. The *ceiling* remains firmly in place, defined by the objective function and available resources.
