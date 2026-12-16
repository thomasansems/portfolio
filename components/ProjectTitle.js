export default function ProjectTitle({ project, scene = false }) {
  const Heading = scene ? 'h2' : 'h1'
  const text = scene || project.movie ? project.title : project.headline
  const dot = text.lastIndexOf('.')
  const domain = text.endsWith('.com')
  return (
    <Heading
      id={scene ? 'projectTitle' : undefined}
      className={domain ? 'display-title domain-title' : 'display-title'}
    >
      {domain ? (
        <>
          {text.slice(0, dot)}
          <span>.</span>
          {text.slice(dot + 1)}
        </>
      ) : (
        text
      )}
    </Heading>
  )
}
