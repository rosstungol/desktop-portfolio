import type { Project } from '@/data/types'

export function ProjectList({
	list,
	onSelect,
}: {
	list: Project[]
	onSelect: (project: Project) => void
}) {
	return (
		<ul className='mb-4 grid grid-cols-1 gap-6 pt-6 has-hover:*:not-hover:opacity-50 md:grid-cols-2'>
			{list.map((project) => (
				<li
					key={project.title}
					className='border-line-subtle hover:border-line-subtle-hover relative space-y-6 overflow-hidden border p-4 transition-colors'
				>
					<div className='border-line-subtle aspect-video w-full overflow-clip border'>
						<img
							src={project.image}
							alt={project.title}
							className='h-full w-full object-cover'
						/>
					</div>
					<h4 className='font-display mb-2 text-xl font-bold md:text-3xl'>
						{project.title}
					</h4>
					<button
						type='button'
						aria-label={`View ${project.title} details`}
						onClick={() => onSelect(project)}
						className='focus-visible:outline-line-strong absolute inset-0 cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2'
					/>
				</li>
			))}
		</ul>
	)
}
