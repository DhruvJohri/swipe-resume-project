import React, { useState } from 'react';
import { Upload, Button, Card, Typography, Spin, App } from 'antd';
import { InboxOutlined, FileTextOutlined } from '@ant-design/icons';
import { useDispatch } from 'react-redux';
import { resumeParser } from '../services/resumeParser';
import { addCandidate } from '../store/candidatesSlice';
import { setMissingFields, setPhase } from '../store/interviewSlice';

const { Dragger } = Upload;
const { Title, Text } = Typography;

const ResumeUpload = ({ onUploadSuccess }) => {
  const [uploading, setUploading] = useState(false);
  const [parsedData, setParsedData] = useState(null);
  const dispatch = useDispatch();
  const { message } = App.useApp();

  const handleUpload = async (file) => {
    setUploading(true)
    try {
      const extractedData = await resumeParser.parseResume(file)
      setParsedData(extractedData)
      
      // Check for missing fields
      const missing = []
      if (!extractedData.name) missing.push('name')
      if (!extractedData.email) missing.push('email')
      if (!extractedData.phone) missing.push('phone')
      
      if (missing.length > 0) {
        dispatch(setMissingFields(missing))
        dispatch(setPhase('info_collection'))
      }
      
      // Create candidate with a single consistent ID
      const candidateId = Date.now().toString()
      dispatch(addCandidate({
        id: candidateId,
        ...extractedData,
        resumeFile: file.name
      }))
      
      message.success('Resume uploaded and parsed successfully!')
      onUploadSuccess(candidateId, extractedData, missing)
      
    } catch (error) {
      message.error(error.message)
    } finally {
      setUploading(false)
    }
    
    return false // Prevent default upload
  }

  const uploadProps = {
    name: 'resume',
    multiple: false,
    accept: '.pdf,.docx',
    beforeUpload: handleUpload,
    showUploadList: false
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <div className="text-center mb-6">
        <FileTextOutlined className="text-4xl text-blue-500 mb-4" />
        <Title level={3}>Upload Your Resume</Title>
        <Text type="secondary">
          Upload your resume in PDF or DOCX format to begin the interview process
        </Text>
      </div>
      
      <Spin spinning={uploading} tip="Parsing resume...">
        <Dragger {...uploadProps} className="mb-4">
          <p className="ant-upload-drag-icon">
            <InboxOutlined />
          </p>
          <p className="ant-upload-text">Click or drag file to this area to upload</p>
          <p className="ant-upload-hint">
            Support for PDF and DOCX files. We'll extract your name, email, and phone number automatically.
          </p>
        </Dragger>
      </Spin>

      {parsedData && (
        <Card size="small" className="mt-4">
          <Title level={5}>Extracted Information:</Title>
          <div className="space-y-2">
            <div><strong>Name:</strong> {parsedData.name || 'Not found'}</div>
            <div><strong>Email:</strong> {parsedData.email || 'Not found'}</div>
            <div><strong>Phone:</strong> {parsedData.phone || 'Not found'}</div>
          </div>
        </Card>
      )}
    </Card>
  )
}

export default ResumeUpload