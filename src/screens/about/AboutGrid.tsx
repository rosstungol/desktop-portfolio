import { GridBackground } from '@/components/about/GridBackground'
import { ProjectCard } from '@/components/about/ProjectCard'
import { SidebarCard } from '@/components/about/SidebarCard'

export function AboutGrid() {
	return (
		<div className='about-grid noise text-fg-bright p-4 has-hover:*:not-hover:opacity-50 md:p-6'>
			<div className='sidebar mb-4 transition-opacity lg:mb-0'>
				<SidebarCard />
			</div>
			<div className='works transition-opacity'>
				<ProjectCard />
			</div>
			<GridBackground />
		</div>
	)
}
