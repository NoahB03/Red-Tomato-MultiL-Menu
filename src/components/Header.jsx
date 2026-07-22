export default function Header() {
  return (
    <div
      className="relative overflow-hidden text-center flex items-center justify-center"
      style={{ padding: '44px 20px', minHeight: 178 }}
    >
      <div
        className="absolute inset-0 bg-cover"
        style={{ backgroundImage: 'url(/header-bg.jpg)', backgroundPosition: 'center 22%' }}
      />
      <div
        className="absolute inset-0"
        style={{ background: 'rgba(20,17,13,0.45)', backdropFilter: 'blur(3px)', WebkitBackdropFilter: 'blur(3px)' }}
      />
      <img
        src="/logo.svg"
        alt="Red Tomato"
        className="relative z-10"
        style={{ width: 128, height: 'auto', filter: 'drop-shadow(0 3px 10px rgba(0,0,0,0.4))' }}
      />
    </div>
  )
}
