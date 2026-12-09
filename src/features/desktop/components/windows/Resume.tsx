import pdfWorkerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { Document, Page, pdfjs } from 'react-pdf'

import { LinkSquare02 } from '@/components/icons/huge'

import 'react-pdf/dist/Page/AnnotationLayer.css'
import 'react-pdf/dist/Page/TextLayer.css'

import { resume } from '@/data/constants'

import { WindowHeader } from '../wrapper/WindowHeader'
import { WindowWrapper } from '../wrapper/WindowWrapper'

pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerSrc

function Resume() {
	return (
		<>
			<WindowHeader
				title='Resume.pdf'
				target='resume'
				rightButton={
					<a
						href={resume.filePath}
						target='_blank'
						rel='noopener noreferrer'
						className='flex-center bg-action-muted text-fg hover:bg-action hover:text-fg-inverse w-fit cursor-pointer gap-1.5 rounded-xl p-2 font-mono text-sm font-bold transition-colors'
					>
						Open in new tab
						<LinkSquare02 size={18} />
					</a>
				}
			/>
			<div className='px-3 pb-3'>
				<Document
					file={resume.filePath}
					loading={
						<div className='text-fg-muted p-4 text-center'>Loading...</div>
					}
					error={
						<div className='text-danger p-4 text-center'>
							Failed to load PDF
						</div>
					}
				>
					<Page
						pageNumber={1}
						width={720}
						renderTextLayer
						renderAnnotationLayer
					/>
				</Document>
			</div>
		</>
	)
}

export default WindowWrapper(Resume, 'resume')
