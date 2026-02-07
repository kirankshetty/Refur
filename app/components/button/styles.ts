const useStyles = (disabled: boolean) => {
  return {
    button: {
      backgroundColor: disabled ? "#f0f0f0" : "#4666FF",
      color: disabled ? "#777" : "#fff",
      padding: "10px 20px",
      borderRadius: "5px",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      flexDirection: "row",
      border: "none",
      cursor: "pointer",
      gap: 10,
    } as React.CSSProperties,
  }
  };

export default useStyles;
