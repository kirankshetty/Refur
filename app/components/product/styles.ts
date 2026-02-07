const useStyles = () => {
  return {
    container: {
      backgroundColor: "#f1f1f1",
      borderRadius: "5px",
      padding: 10,
      marginBottom: 10,
    } as React.CSSProperties,
    image: {
      width: 70,
      resizeMode: "contain",
    } as React.CSSProperties,
    body: {
      display: "flex",
      flexDirection: "row",
      gap: 20,
      alignItems: "center",
    } as React.CSSProperties,
    title: {
      color: "#333",
      fontWeight: "700",
      fontSize: 18,
    } as React.CSSProperties,
    organization: {
      color: "#555",
      fontSize: 12,
      fontWeight: "600",
    } as React.CSSProperties,
    user: {
      color: "#888",
      fontSize: 14,
    } as React.CSSProperties,
  };
};

export default useStyles;
