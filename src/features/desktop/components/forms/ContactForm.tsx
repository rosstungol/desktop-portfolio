import { type SyntheticEvent, useEffect, useRef, useState } from 'react'
import * as z from 'zod'

import {
	CircleAlert,
	CircleCheck,
	ListRestart,
	Send,
} from '@/components/icons/huge'
import { Button } from '@/components/ui/Button'
import { cn } from '@/utils/cn'

export const contactFormSchema = z.object({
	name: z.string().trim().min(1, 'Name is required'),
	email: z.string().trim().min(1, 'Email is required').pipe(z.email()),
	message: z.string().trim().min(1, 'Message is required'),
})

type ContactFormData = {
	name: string
	email: string
	message: string
}

const INITIAL_FORM_DATA: ContactFormData = {
	name: '',
	email: '',
	message: '',
}

// Web3Forms access keys are public. The literal keeps builds without a .env
// working; when the env var is set it wins.
const WEB3FORMS_ACCESS_KEY =
	import.meta.env.VITE_WEB3FORMS_ACCESS_KEY ||
	'5b41650a-1de2-4dbd-844e-3d4e089c2b54'

export function ContactForm() {
	const [isLoading, setIsLoading] = useState<boolean>(false)
	const [formData, setFormData] = useState(INITIAL_FORM_DATA)
	const [formErrors, setFormErrors] = useState<Record<string, string>>({})
	const [submitStatus, setSubmitStatus] = useState<{
		type: 'success' | 'error' | null
		message: string
	}>({
		type: null,
		message: '',
	})
	const statusTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(
		undefined
	)

	useEffect(() => () => clearTimeout(statusTimerRef.current), [])

	const handleChange = (
		e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
	) => {
		setFormData((prev) => ({
			...prev,
			[e.target.name]: e.target.value,
		}))

		setFormErrors((prev) => ({
			...prev,
			[e.target.name]: '',
		}))
	}

	const showSubmitMessage = (type: 'success' | 'error', message: string) => {
		setSubmitStatus({ type, message })

		clearTimeout(statusTimerRef.current)
		statusTimerRef.current = setTimeout(() => {
			setSubmitStatus({
				type: null,
				message: '',
			})
		}, 4000)
	}

	const onSubmit = async (e: SyntheticEvent<HTMLFormElement>) => {
		e.preventDefault()

		setFormErrors({})

		const dataValidation = contactFormSchema.safeParse(formData)

		if (!dataValidation.success) {
			dataValidation.error.issues.forEach((err) => {
				const field = err.path[0] as string
				setFormErrors((prev) => ({ ...prev, [field]: err.message }))
			})

			return
		}

		const payload = {
			...dataValidation.data,
			access_key: WEB3FORMS_ACCESS_KEY,
		}

		const json = JSON.stringify(payload)

		try {
			setIsLoading(true)

			const controller = new AbortController()
			const timeoutId = setTimeout(() => controller.abort(), 10000)

			const res = await fetch('https://api.web3forms.com/submit', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					Accept: 'application/json',
				},
				body: json,
				signal: controller.signal,
			})

			clearTimeout(timeoutId)

			const data = await res.json()

			if (data.success) {
				showSubmitMessage('success', 'Message sent successfully.')
				setFormData(INITIAL_FORM_DATA)
				setFormErrors({})
			} else {
				showSubmitMessage('error', 'Something went wrong. Please try again.')
			}
		} catch (error) {
			if (error instanceof Error && error.name === 'AbortError') {
				showSubmitMessage('error', 'Request timed out. Please try again.')
			} else {
				console.error('Error', error)
				showSubmitMessage('error', 'Network error. Please try again.')
			}
		} finally {
			setIsLoading(false)
		}
	}

	return (
		<div className='relative'>
			<p className='mb-4 text-base lg:text-xl'>
				Have something in mind? Drop me a line below.
			</p>
			<form onSubmit={onSubmit} className='space-y-5 lg:space-y-8'>
				<div className='flex flex-col gap-2'>
					<div className='flex items-center justify-between gap-3'>
						<label htmlFor='name' className='text-base font-bold lg:text-xl'>
							Name
						</label>
						<p
							id='name-error'
							className='text-danger min-h-5 text-sm lg:min-h-7 lg:text-xl'
						>
							{formErrors.name}
						</p>
					</div>
					<input
						id='name'
						type='text'
						name='name'
						value={formData.name}
						onChange={handleChange}
						placeholder='Juan dela Cruz'
						className='border-line-muted hover:border-line-strong focus:border-line-strong focus:ring-focus rounded-lg border-2 p-2 text-base transition-colors focus:ring-2 focus:outline-none lg:text-2xl'
						aria-invalid={!!formErrors.name}
						aria-describedby={formErrors.name ? 'name-error' : undefined}
					/>
				</div>

				<div className='flex flex-col gap-2'>
					<div className='flex items-center justify-between gap-3'>
						<label htmlFor='email' className='text-base font-bold lg:text-xl'>
							Email
						</label>
						<p
							id='email-error'
							className='text-danger min-h-5 text-sm lg:min-h-7 lg:text-xl'
						>
							{formErrors.email}
						</p>
					</div>
					<input
						id='email'
						type='email'
						name='email'
						value={formData.email}
						onChange={handleChange}
						placeholder='you@example.com'
						className='border-line-muted hover:border-line-strong focus:border-line-strong focus:ring-focus rounded-lg border-2 p-2 text-base transition-colors focus:ring-2 focus:outline-none lg:text-2xl'
						aria-invalid={!!formErrors.email}
						aria-describedby={formErrors.email ? 'email-error' : undefined}
					/>
				</div>

				<div className='flex flex-col gap-2'>
					<div className='flex items-center justify-between gap-3'>
						<label htmlFor='message' className='text-base font-bold lg:text-xl'>
							Message
						</label>
						<p
							id='message-error'
							className='text-danger min-h-5 text-sm lg:min-h-7 lg:text-xl'
						>
							{formErrors.message}
						</p>
					</div>
					<textarea
						id='message'
						name='message'
						value={formData.message}
						onChange={handleChange}
						placeholder='Write your message here...'
						className='border-line-muted hover:border-line-strong focus:border-line-strong focus:ring-focus resize-none rounded-lg border-2 p-2 text-base transition-colors focus:ring-2 focus:outline-none lg:text-2xl'
						aria-invalid={!!formErrors.message}
						aria-describedby={formErrors.message ? 'message-error' : undefined}
						rows={5}
					/>
				</div>

				<p
					className={cn(
						'flex min-h-6 items-center gap-2 text-sm lg:absolute lg:right-0 lg:bottom-10 lg:text-xl',
						submitStatus.type === 'error' ? 'text-danger' : 'text-success'
					)}
				>
					{submitStatus.type === 'success' && <CircleCheck />}
					{submitStatus.type === 'error' && <CircleAlert />}
					{submitStatus.message}
				</p>

				<div className='mt-8 flex justify-end gap-3 lg:mt-20 lg:gap-4'>
					<Button
						type='reset'
						variant='secondary'
						className='lg:text-xl'
						onClick={() => {
							setFormData(INITIAL_FORM_DATA)
							setFormErrors({})
						}}
						disabled={isLoading}
					>
						<ListRestart />
						Reset
					</Button>
					<Button type='submit' className='lg:text-xl' disabled={isLoading}>
						<Send />
						Submit Form
					</Button>
				</div>
			</form>
		</div>
	)
}
