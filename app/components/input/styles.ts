const useStyles = () => {
  return {
    container: {
      display: "flex",
      marginBottom: "10px",
      flexDirection: "column",
    } as React.CSSProperties,
    input: {
      padding: "8px 16px",
      border: "1px solid #f5f5f5",
      borderRadius: "5px",
      color: "#333",
      fontWeight: 300,
      fontSize: "0.8rem",
    } as React.CSSProperties,
    error: {
      color: "red",
    } as React.CSSProperties,
    label: {
      marginBottom: "5px",
      color: "#444",
      fontSize: "0.8rem",
    } as React.CSSProperties,
    fileUploader: {
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      padding: "20px",
      border: "1px dashed #ccc",
      borderRadius: "10px",
      cursor: "pointer",
      marginBottom: "20px",
    } as React.CSSProperties,
    uploadText: {
      color: "#888",
      fontSize: "0.8rem",
      textAlign: "center",
    } as React.CSSProperties,
    selectedFile: {
      display: "flex",
      flexDirection: "row",
      alignItems: "center",
      padding: "20px",
      border: "1px dashed #ccc",
      backgroundColor: "#f9f9f9",
      borderRadius: "10px",
      marginBottom: "20px",
    } as React.CSSProperties,
    fileName: {
      color: "#333",
      fontSize: "0.8rem",
      textAlign: "center",
      overflow: "hidden",
      whiteSpace: "nowrap",
      textOverflow: "ellipsis",
      width: "100%",
      maxWidth: "200px",
    } as React.CSSProperties,
    cross:{
      marginLeft: "auto",
      color: "#fff",
      cursor: "pointer",
      width: "25px",
      backgroundColor: "#888",
      justifyContent: "center",
      alignItems: "center",
      textAlign: "center",
      lineHeight: "20px",
      borderRadius: "50%",
      padding: "2px",
      fontWeight: "bold",
    } as React.CSSProperties,
  };
};

export default useStyles;
