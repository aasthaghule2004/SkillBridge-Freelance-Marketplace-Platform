export default function Card({ children, className = '', hover = true, ...props }) {
  return (
    <div
      className={`glass-card p-5 ${hover ? 'hover:shadow-card-hover hover:-translate-y-0.5' : ''} transition-all duration-300 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
