import React from "react";
import { ArrowLeft } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

const BackButton = ({ fallbackTo = "/", label = "Back", className = "" }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleBack = () => {
    if (location.state?.backTo) {
      navigate(-1);
      return;
    }
    navigate(fallbackTo);
  };

  return (
    <button
      type="button"
      className={`back-button btn ${className}`.trim()}
      onClick={handleBack}
      aria-label={label}
    >
      <ArrowLeft size={17} aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
};

export default BackButton;