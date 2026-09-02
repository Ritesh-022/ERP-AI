import Navbar from '../../components/Navbar'
import '../../styles/pages/about.css'

export default function About() {
  return (
    <div className="about-page">
      <Navbar />
      <div className="content">
        <h1>About CampusVerse</h1>
        <p>CampusVerse is a next-generation university management system combining ERP functionality with AI-powered campus intelligence.</p>
      </div>
    </div>
  )
}
