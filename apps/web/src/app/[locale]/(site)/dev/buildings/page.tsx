import { notFound } from 'next/navigation'
import { BuildingsPreview } from './BuildingsPreview'

/** Visual QA for the road buildings. Development only: production answers 404. */
export default function BuildingsDevPage() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <BuildingsPreview />
}
