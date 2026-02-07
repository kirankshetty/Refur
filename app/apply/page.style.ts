import { useMediaQuery } from "react-responsive";

const useStyles = () => {
  const isMobile = useMediaQuery({ query: "(max-width: 767px)" });
  console.log(isMobile);
  return {
    container: {
      display: "flex",
      flexDirection: "column",
      justifyContent: "flex-start",
      padding: "20px 0px",
      alignItems: "center",
      width: "100%",
      height: "100vh",
      backgroundColor: "#f0f0f0",
    } as React.CSSProperties,
    body: {
      display: "flex",
      maxWidth: "500px",
      margin: "20px",
      flexDirection: "column",
      justifyContent: "center",
      backgroundColor: "#fff",
      padding: "20px",
      borderRadius: "10px",
    } as React.CSSProperties,
    heading: {
      fontSize: "2rem",
      color: "#333",
    },
    logoTitle: {
      fontSize: "1.5rem",
      color: "#333",
      marginBottom: "20px",
      textAlign: "center",
    } as React.CSSProperties,
    tnc: {
      color: "#999",
      fontSize: "0.6rem",
      textAlign: "center",
      padding: "10px",
    } as React.CSSProperties,
    logo: {
      width: "50px",
      height: "50px",
      contain: "resize",
    } as React.CSSProperties,
    successCont: {
      display: "flex",
      backgroundColor: "#f0f0f0",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center",
      height: "100vh",
    } as React.CSSProperties,
    successBody: {
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      padding: "20px",
      backgroundColor: "#fff",
      borderRadius: "10px",
    } as React.CSSProperties,
    successTitle: {
      color: "#333",
      fontWeight: "700",
      fontSize: "0.8rem",
      textAlign: "center",
    } as React.CSSProperties,
    headerDesc: {
      color: "#333",
      fontSize: "0.7rem",
      marginBottom: "20px",
      textAlign: "center",
    } as React.CSSProperties,
  };
};

export default useStyles;
