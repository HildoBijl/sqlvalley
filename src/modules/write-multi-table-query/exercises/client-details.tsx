import { SQLDisplay } from '@sqlvalley/sql'
import { defineSQLMonoExercise } from '@sqlvalley/sql-exercises'

import { SpeechBox } from '@/learning'
import { Par } from '@/ui'

const variants = [
	{
		problem: 'Retrieve the distinct combinations of buyer username, first name, last name and email for accounts that bought a "PAINTING" in a "COMPLETED" transaction.',
		query: `SELECT DISTINCT a.username, a.first_name, a.last_name, a.email
FROM accounts AS a
JOIN transactions AS t
	ON t.buyer = a.username
JOIN products AS p
	ON p.p_id = t.prod_id
WHERE t.status = 'COMPLETED'
	AND p.category = 'PAINTING'`,
		evidence: 'I’m putting together a confidential internal brief. Could you get me the email details for the clients who bought paintings?',
		payoff: 'Those identities and contact details complete the missing part of my brief. Please leave the follow-up with me.',
	},
	{
		problem: 'Retrieve the distinct combinations of buyer username, first name, last name and phone for accounts that bought a "PAINTING" in a "COMPLETED" transaction.',
		query: `SELECT DISTINCT a.username, a.first_name, a.last_name, a.phone
FROM accounts AS a
JOIN transactions AS t
	ON t.buyer = a.username
JOIN products AS p
	ON p.p_id = t.prod_id
WHERE t.status = 'COMPLETED'
	AND p.category = 'PAINTING'`,
		evidence: 'I’m putting together a confidential internal brief. Could you get me the phone numbers for the clients who bought paintings?',
		payoff: 'Those identities and contact details complete the missing part of my brief. Please leave the follow-up with me.',
	},
	{
		problem: 'Retrieve the distinct combinations of buyer username, first name, last name and address for accounts that bought a "PAINTING" in a "COMPLETED" transaction.',
		query: `SELECT DISTINCT a.username, a.first_name, a.last_name, a.address
FROM accounts AS a
JOIN transactions AS t
	ON t.buyer = a.username
JOIN products AS p
	ON p.p_id = t.prod_id
WHERE t.status = 'COMPLETED'
	AND p.category = 'PAINTING'`,
		evidence: 'I’m putting together a confidential internal brief. Could you get me the addresses for the clients who bought paintings?',
		payoff: 'Those identities and contact details complete the missing part of my brief. Please leave the follow-up with me.',
	},
] as const

export default defineSQLMonoExercise({
	exerciseId: 'client-details',
	definition: {
		metadata: { version: 1 },
		generateParameters: () => ({ variant: Math.floor(Math.random() * variants.length) }),
		getSolution: ({ parameters }) => ({ query: variants[parameters.variant].query }),
	},
	component: {
		Problem: ({ parameters }) => <Par>{variants[parameters.variant].problem}</Par>,
		Prompt: ({ parameters }) => <>
			{/* Purpose: Retrieve contact information under an unverified internal pretext. */}
			{/* Goal: Join buyer accounts through completed asset transactions. */}
			<SpeechBox person="wheatley"><Par>{variants[parameters.variant].evidence}</Par></SpeechBox>
		</>,
		Payoff: ({ parameters }) => <>
			{/* Purpose: Interpret the investigation’s result. */}
			{/* Goal: Join buyer accounts through completed asset transactions. */}
			<SpeechBox person="wheatley"><Par>{variants[parameters.variant].payoff}</Par></SpeechBox>
		</>,
		Solution: ({ parameters }) => <>
			<Par>Join accounts to the buyer key and products to the asset key; DISTINCT avoids repeating the same account across qualifying sales.</Par>
			<SQLDisplay>{variants[parameters.variant].query}</SQLDisplay>
		</>,
	},
})
