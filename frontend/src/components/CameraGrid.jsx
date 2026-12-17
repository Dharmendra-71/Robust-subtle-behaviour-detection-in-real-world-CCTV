export default function CameraGrid({ cameras, onView, onStart, onStop }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {cameras.map((camera) => (
        <CameraCard
          key={camera.id}
          camera={camera}
          onView={onView}
          onStart={onStart}
          onStop={onStop}
        />
      ))}
    </div>
  )
}
