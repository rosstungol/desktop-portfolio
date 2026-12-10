import { socialLinks } from '@/data/constants'
import { ContactForm } from '@/features/desktop/components/forms/ContactForm'
import { IconLink } from '@/features/desktop/components/ui/IconLink'
import { useIsMobile } from '@/hooks/useIsMobile'

export function ContactScreen() {
	const isMobile = useIsMobile()

	return (
		<div className='flex flex-col lg:h-185 lg:w-250 lg:flex-row lg:rounded-b-xl'>
			<aside className='bg-surface-subtle lg:col-center m-4 rounded-lg p-4 sm:m-8 md:m-12 lg:m-3 lg:w-140 lg:flex-2'>
				<div className='flex items-center gap-4 lg:flex-col lg:gap-0'>
					<div className='flex-center size-20 shrink-0 overflow-clip rounded-full lg:mb-8 lg:size-40'>
						<img src='/images/me.avif' alt='Portrait of Ross Tungol' />
					</div>
					<div className='min-w-0 lg:contents'>
						<h2 className='mb-2 text-2xl font-bold lg:mb-6 lg:text-5xl'>
							Ross Tungol
						</h2>
						<ul className='flex gap-3 lg:gap-6'>
							{socialLinks.map(({ link, label, Icon }) => (
								<li key={label}>
									<IconLink
										href={link}
										label={label}
										rounded={true}
										size={isMobile ? 'sm' : 'md'}
										{...(!link.startsWith('mailto:') && {
											target: '_blank',
											rel: 'noopener noreferrer',
										})}
										Icon={Icon}
									/>
								</li>
							))}
						</ul>
					</div>
				</div>
			</aside>
			<div className='min-h-0 flex-1 px-4 pb-6 sm:px-8 md:px-12 lg:flex-3 lg:px-8 lg:py-10'>
				<ContactForm />
			</div>
		</div>
	)
}
