import React, { useState } from 'react';
import {
  Button,
  Card,
  Flex,
  Form,
  Input,
  Spin,
  Alert,
  Typography,
  Modal
} from "antd";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import loginImage from "../assets/login.png";
import useLogin from '../hooks/useLogin';

const Login = () => {
  const { error, loading, loginUser } = useLogin();
  const [redirectLoading, setRedirectLoading] = useState(false);

  const [searchParams] = useSearchParams();
  const redirectCampaignId = searchParams.get("redirect_campaign_id");
  const navigate = useNavigate();

  const handleLogin = async (values) => {
    await loginUser(values);

    const storedUser = JSON.parse(localStorage.getItem("userData"));
    const user_id = storedUser?.user_id;

    if (redirectCampaignId && user_id) {
      try {
        setRedirectLoading(true);

        // Fetch campaign base URL by ID
        const campaignRes = await fetch(`https://api.growwpaisa.com/campaign/${redirectCampaignId}`);
        const campaignData = await campaignRes.json();

        if (!campaignRes.ok || !campaignData?.link) throw new Error("Campaign not found");

        const base_url = campaignData.link;

        // Generate click_id and get final URL
        const clickRes = await fetch('https://api.growwpaisa.com/click/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            user_id,
            campaign_id: redirectCampaignId,
            base_url,
          }),
        });

        const data = await clickRes.json();
        if (clickRes.ok && data.campaignUrl) {
          window.open(data.campaignUrl, '_blank'); // ✅ Open in new tab
          return;
        } else {
          console.error('Failed to generate campaign URL');
        }
      } catch (err) {
        console.error("Redirect after login failed:", err.message);
      } finally {
        setRedirectLoading(false);
      }
    }

    // Default fallback redirect
    navigate("/campaigns");
  };

  return (
    <>
      <Card className="form-container">
        <Flex gap="large" align="center">
          {/* Image */}
          <Flex flex={1}>
            <img
              src={loginImage}
              alt="Login illustration"
              className="auth-image"
            />
          </Flex>

          {/* Form */}
          <Flex vertical flex={1}>
            <Typography.Title level={3} strong className="title">
              Sign In
            </Typography.Title>
            <Typography.Text type="secondary" strong className="slogan">
              Unlock your World.
            </Typography.Text>

            <Form layout="vertical" onFinish={handleLogin} autoComplete="off">
              <Form.Item
                label="Email"
                name="email"
                rules={[
                  { required: true, message: "Please input your Email!" },
                  { type: "email", message: "The input is not valid Email!" },
                ]}
              >
                <Input size="large" placeholder="Enter your email" />
              </Form.Item>

              <Form.Item
                label="Password"
                name="password"
                rules={[{ required: true, message: "Please input your Password!" }]}
              >
                <Input.Password size="large" placeholder="Enter your password" />
              </Form.Item>

              {error && (
                <Alert
                  description={error}
                  type="error"
                  showIcon
                  closable
                  className="alert"
                />
              )}

              <Form.Item>
                <Button
                  type={loading ? '' : 'primary'}
                  htmlType="submit"
                  size="large"
                  className="btn"
                >
                  {loading ? <Spin /> : 'Sign In'}
                </Button>
              </Form.Item>

              <Form.Item>
                <Link to="/register">
                  <Button size="large" className="btn">
                    Create an Account
                  </Button>
                </Link>
              </Form.Item>
            </Form>
          </Flex>
        </Flex>
      </Card>

      {/* ✅ Redirect loading modal */}
      <Modal
        open={redirectLoading}
        footer={null}
        closable={false}
        centered
        maskClosable={false}
      >
        <div style={{ textAlign: 'center', padding: '20px' }}>
          <Spin size="large" />
          <div style={{ marginTop: '15px' }}>
            Generating your campaign link...
          </div>
        </div>
      </Modal>
    </>
  );
};

export default Login;



// import React from 'react';
// import {
//   Button,
//   Card,
//   Flex,
//   Form,
//   Input,
//   Spin,
//   Alert,
//   Typography
// } from "antd";
// import { Link, useSearchParams, useNavigate } from "react-router-dom";
// import loginImage from "../assets/login.png";
// import useLogin from '../hooks/useLogin';

// const Login = () => {
//   const { error, loading, loginUser } = useLogin();

//   const [searchParams] = useSearchParams();
//   const redirectCampaignId = searchParams.get("redirect_campaign_id");
//   const navigate = useNavigate();

//   const handleLogin = async (values) => {
//     await loginUser(values);

//     const storedUser = JSON.parse(localStorage.getItem("userData"));
//     const user_id = storedUser?.user_id;

//     if (redirectCampaignId && user_id) {
//       try {
//         // Fetch campaign base URL by ID
//         const campaignRes = await fetch(`https://api.growwpaisa.com/campaign/${redirectCampaignId}`);
//         const campaignData = await campaignRes.json();

//         if (!campaignRes.ok || !campaignData?.link) throw new Error("Campaign not found");

//         const base_url = campaignData.link;

//         // Generate click_id and get final URL
//         const clickRes = await fetch('https://api.growwpaisa.com/click/generate', {
//           method: 'POST',
//           headers: { 'Content-Type': 'application/json' },
//           body: JSON.stringify({
//             user_id,
//             campaign_id: redirectCampaignId,
//             base_url,
//           }),
//         });

//         const data = await clickRes.json();
//         if (clickRes.ok && data.campaignUrl) {
//           window.location.href = data.campaignUrl; // Full redirect
//           return;
//         } else {
//           console.error('Failed to generate campaign URL');
//         }
//       } catch (err) {
//         console.error("Redirect after login failed:", err.message);
//       }
//     }

//     // Default fallback redirect if no campaign redirection
//     navigate("/campaigns");
//   };

//   return (
//     <Card className="form-container">
//       <Flex gap="large" align="center">
//         {/* Image */}
//         <Flex flex={1}>
//           <img
//             src={loginImage}
//             alt="Login illustration"
//             className="auth-image"
//           />
//         </Flex>

//         {/* Form */}
//         <Flex vertical flex={1}>
//           <Typography.Title level={3} strong className="title">
//             Sign In
//           </Typography.Title>
//           <Typography.Text type="secondary" strong className="slogan">
//             Unlock your World.
//           </Typography.Text>

//           <Form layout="vertical" onFinish={handleLogin} autoComplete="off">
//             <Form.Item
//               label="Email"
//               name="email"
//               rules={[
//                 { required: true, message: "Please input your Email!" },
//                 { type: "email", message: "The input is not valid Email!" },
//               ]}
//             >
//               <Input size="large" placeholder="Enter your email" />
//             </Form.Item>

//             <Form.Item
//               label="Password"
//               name="password"
//               rules={[
//                 { required: true, message: "Please input your Password!" },
//               ]}
//             >
//               <Input.Password size="large" placeholder="Enter your password" />
//             </Form.Item>

//             {error && (
//               <Alert
//                 description={error}
//                 type="error"
//                 showIcon
//                 closable
//                 className="alert"
//               />
//             )}

//             <Form.Item>
//               <Button
//                 type={loading ? '' : 'primary'}
//                 htmlType="submit"
//                 size="large"
//                 className="btn"
//               >
//                 {loading ? <Spin /> : 'Sign In'}
//               </Button>
//             </Form.Item>

//             <Form.Item>
//               <Link to="/register">
//                 <Button size="large" className="btn">
//                   Create an Account
//                 </Button>
//               </Link>
//             </Form.Item>
//           </Form>
//         </Flex>
//       </Flex>
//     </Card>
//   );
// };

// export default Login;



// import React from 'react';
// import { Button, Card, Flex, Form, Input, Spin, Alert, Typography } from "antd";
// import { Link } from "react-router-dom";
// import loginImage from "../assets/login.png";
// import useLogin from '../hooks/useLogin';
// import { useSearchParams, useNavigate } from "react-router-dom";

// const [searchParams] = useSearchParams();
// const redirectCampaignId = searchParams.get("redirect_campaign_id");
// const navigate = useNavigate();


// const Login = () => {

//     const {error, loading, loginUser} = useLogin();

//     const handleLogin = async(values)=>{
//         await loginUser(values);
//     }

//   return (
//     <Card className="form-container">
//       <Flex gap="large" align="center">
//          {/* Image */}
//          <Flex flex={1}>
      
// <img src={loginImage} alt="Login illustration" className="auth-image" />
//         </Flex>
//         {/* form */}
//         <Flex vertical flex={1}>
//           <Typography.Title level={3} strong className="title">
//                 Sign In
//           </Typography.Title>
//           <Typography.Text type="secondary" strong className="slogan">
//             Unlock your World. 
//           </Typography.Text>
//           <Form layout="vertical" onFinish={handleLogin} autoComplete="off">
            
//             <Form.Item
//               label="Email"
//               name="email"
//               rules={[
//                 {
//                   required: true,
//                   message: "Please input your Email!",
//                 },
//                 {
//                   type: "email",
//                   message: "The input is not valid Email!",
//                 },
//               ]}
//             >
//               <Input size="large" placeholder="Enter your email" />
//             </Form.Item>
//             <Form.Item
//               label="Password"
//               name="password"
//               rules={[
//                 {
//                   required: true,
//                   message: "Please input your Password!",
//                 },
//               ]}
//             >
//               <Input.Password size="large" placeholder="Enter your password" />
//             </Form.Item>
          

//             {error && (
//               <Alert
//                 description={error}
//                 type="error"
//                 showIcon
//                 closable
//                 className="alert"
//               />
//             )}

//             <Form.Item>
//               <Button
//                 type={`${loading ? '' : 'primary' }`}
//                 htmlType="submit"
//                 size="large"
//                 className="btn"
//               >
//                 {loading ? <Spin/> : 'Sign In '}
                 
//               </Button>
//             </Form.Item>
//             <Form.Item>
//               <Link to="/register">
//                 <Button size="large" className="btn">
//                   Create an Account
//                 </Button>
//               </Link>
//             </Form.Item>
//           </Form>
//         </Flex>
       
//       </Flex>
//     </Card>
//   )
// }

// export default Login