"use client";
import React, { useEffect, useRef, useState } from "react";
import useStyles from "./page.style";
import { FileUploader, InputComponent } from "../components/input";
import { ButtonComponent } from "../components/button";
import { APIS, API_BASE_URL, GetDataType } from "../config/config";
import { ProductInfo } from "../components/product";
import Image from "next/image";
import { submitApplication, verifyReferral } from "../hooks/apiReq";

enum Status {
  loading = "loading",
  submitting = "submitting",
  otpVerification = "otpVerification",
  otpVerifying = "otpVerifying",
  success = "success",
  error = "error",
}

const Apply: React.FC = (props) => {
  const [name, setName] = useState<string>("");
  const [mobile, setMobile] = useState<string>("");
  const [linkedin, setLinkedin] = useState<string>("");
  const [about, setAbout] = useState<string>("");
  const [resume, setResume] = useState<string>();
  const [otp, setOtp] = useState<string>("");
  const styles = useStyles();
  const [data, setData] = useState<GetDataType>();
  const referralRef = useRef<any>();
  const [status, setStatus] = useState<Status>();

  useEffect(() => {
    getData();
  }, []);

  const getData = async () => {
    const path = window.location.href;
    // const url =
    //   "https://www.example.com/product/NjVkYzVkMThkZjcwZTBjZGZmN2JiZTA1?ref=NjYxY2UxMmVhMzA3NGRkMzZlYzcxOGRi";
    try {
      const response = await fetch(
        API_BASE_URL + APIS.getLinkData + "?link=" + path
      );
      response.json().then((data: GetDataType) => {
        setData(data);
      });
    } catch (error) {
      console.error("Error fetching data", error);
    }
  };

  const onSubmit = async () => {
    console.log("submitting", data?.product);
    const payload = {
      product: data?.product._id,
      brief: about,
      referredTo: {
        name,
        mobile,
        linkedin,
        about,
        resume: resume,
      },
    };
    setStatus(Status.submitting);
    const res = submitApplication(payload);
    res
      .then((result) => {
        if (!result?.error) {
          referralRef.current = result;
          setStatus(Status.otpVerification);
        }
        console.log(result);
      })
      .catch((err) => {
        console.log(err);
      });
  };
  const onVerify = async () => {
    const payload = {
      otp: otp,
    };
    setStatus(Status.otpVerifying);
    const res = verifyReferral(referralRef.current.data._id, payload);
    res
      .then((result) => {
        console.log("success", result);
        setStatus(Status.success);
      })
      .catch((err) => {
        console.log("error", err);
      });
  };
  const renderBody = () => {
    return (
      <>
        <InputComponent
          label="Full Name"
          placeholder="Enter Full Name"
          value={name}
          onChange={(e: string) => setName(e)}
        />
        <InputComponent
          label="Mobile Number"
          placeholder="Enter Mobile Number"
          value={mobile}
          onChange={(e: string) => setMobile(e)}
        />
        <InputComponent
          label="LinkedIn"
          placeholder="Enter LinkedIn URL"
          value={linkedin}
          onChange={(e: string) => setLinkedin(e)}
        />
        <InputComponent
          label="Tell more about you"
          placeholder="Something about him/her special areas, Portfolio links here..."
          value={about}
          onChange={(e: string) => setAbout(e)}
        />
        <FileUploader
          label="Upload Resume"
          onChange={(e: string) => setResume(e)}
        />
      </>
    );
  };
  const renderOtpVerification = () => {
    return (
      <InputComponent
        label="Enter OTP"
        placeholder="Enter OTP"
        value={otp}
        onChange={(e: string) => setOtp(e)}
      />
    );
  };

  const isBtnDisabled = !name || !mobile || !linkedin || !about || !resume;
  const isOtpVerification = status == Status.otpVerification;

  const handleBtnClick = () => {
    if (isOtpVerification) {
      onVerify();
    } else {
      onSubmit();
    }
  };

  if (status == Status.success) {
    return (
      <div style={styles.successCont}>
        <div style={styles.successBody}>
          <h2 style={styles.successTitle}>
            Application Submitted Successfully. <br />
            We will get back to you soon.
          </h2>
          <h4 style={styles.headerDesc}>
            Download Refur App to get more opportunities
          </h4>
          <ButtonComponent
          
            onClick={() => {
              window.location.href = "/";
            }}
          >
            Download Now
          </ButtonComponent>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <Image
        src="/assets/images/logo.png"
        alt="bg"
        width={30}
        height={30}
        style={styles.logo}
      />
      <div style={styles.body}>
        <ProductInfo data={data} />
        {referralRef.current ? renderOtpVerification() : renderBody()}
        <ButtonComponent
          onClick={handleBtnClick}
          disabled={
            isBtnDisabled ||
            status == Status.submitting ||
            status == Status.otpVerifying
          }
          loading={status == Status.submitting || status == Status.otpVerifying}
        >
          {isOtpVerification ? "Submit" : "Apply"}
        </ButtonComponent>
      </div>
      <p style={styles.tnc}>
        {` T&C Apply. By submitting the application, \nyou agree to our terms and
        conditions.`}
      </p>
    </div>
  );
};

export default Apply;
