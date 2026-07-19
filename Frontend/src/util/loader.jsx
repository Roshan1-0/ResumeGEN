
import React from "react"
import { ThreeDots } from "react-loader-spinner"
import "../styles/loader.scss"

const Loader = ({
  text = "Please wait...",
  subtext = ""
}) => {
  return (
    <main className="loader-page-wrapper">
      <div className="loader-container">
        <ThreeDots
          visible={true}
          height="80"
          width="80"
          color="#f5d3c8"
          radius="9"
          ariaLabel="three-dots-loading"
        />

        <p className="loader-text">{text}</p>

        {subtext && (
          <span className="loader-subtext">
            {subtext}
          </span>
        )}
      </div>
    </main>
  )
}

export default Loader

