import logoMarkImg from './assets/img/logo-sticky.png'

function LogoMark({ className }) {
  return <img className={className} src={logoMarkImg} alt="" />
}

export default function Logo({ className = '', markClassName = '', textClassName = '', showEst = true }) {
  return (
    <span className={`brand ${className}`}>
      <LogoMark className={`brand-mark ${markClassName}`} />
      <span className={`brand-text ${textClassName}`}>
        <span className="brand-name">DA <em>Travel</em></span>
        {showEst && <span className="brand-est">Est. 1948</span>}
      </span>
    </span>
  )
}
