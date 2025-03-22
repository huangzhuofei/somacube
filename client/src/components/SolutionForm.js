import React, { useState } from 'react';
import { Form, Button, Row, Col } from 'react-bootstrap';

const SolutionForm = ({ onSubmit }) => {
  const [formData, setFormData] = useState({
    lPosition: '',
    tPosition: '',
    threeClawPosition: '',
    threeBlockPosition: '',
    frontImage: null,
    backImage: null
  });
  
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // 验证坐标格式
  const validateCoordinate = (value) => {
    const regex = /^[0-2][0-2][0-2]$/;
    return regex.test(value);
  };

  // 处理输入变化
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    
    // 清除此字段的错误
    if (formErrors[name]) {
      setFormErrors({
        ...formErrors,
        [name]: null
      });
    }
  };

  // 处理文件上传
  const handleFileChange = (e) => {
    const { name, files } = e.target;
    setFormData({
      ...formData,
      [name]: files[0]
    });
  };

  // 验证表单
  const validateForm = () => {
    const errors = {};
    
    if (!formData.lPosition) {
      errors.lPosition = 'L型组件坐标是必填的';
    } else if (!validateCoordinate(formData.lPosition)) {
      errors.lPosition = '坐标格式必须是3位数字，每位为0-2';
    }
    
    if (!formData.tPosition) {
      errors.tPosition = 'T型组件坐标是必填的';
    } else if (!validateCoordinate(formData.tPosition)) {
      errors.tPosition = '坐标格式必须是3位数字，每位为0-2';
    }
    
    if (!formData.threeClawPosition) {
      errors.threeClawPosition = '三爪型组件坐标是必填的';
    } else if (!validateCoordinate(formData.threeClawPosition)) {
      errors.threeClawPosition = '坐标格式必须是3位数字，每位为0-2';
    }
    
    if (!formData.threeBlockPosition) {
      errors.threeBlockPosition = '三块型组件坐标是必填的';
    } else if (!validateCoordinate(formData.threeBlockPosition)) {
      errors.threeBlockPosition = '坐标格式必须是3位数字，每位为0-2';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // 提交表单
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setSubmitting(true);
    
    // 创建FormData对象用于提交
    const submitData = new FormData();
    submitData.append('lPosition', formData.lPosition);
    submitData.append('tPosition', formData.tPosition);
    submitData.append('threeClawPosition', formData.threeClawPosition);
    submitData.append('threeBlockPosition', formData.threeBlockPosition);
    
    if (formData.frontImage) {
      submitData.append('frontImage', formData.frontImage);
    }
    
    if (formData.backImage) {
      submitData.append('backImage', formData.backImage);
    }
    
    try {
      const success = await onSubmit(submitData);
      
      if (success) {
        // 重置表单
        setFormData({
          lPosition: '',
          tPosition: '',
          threeClawPosition: '',
          threeBlockPosition: '',
          frontImage: null,
          backImage: null
        });
        
        // 重置文件输入
        document.getElementById('frontImage').value = '';
        document.getElementById('backImage').value = '';
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Form onSubmit={handleSubmit}>
      <Row>
        <Col md={6} lg={3}>
          <Form.Group className="mb-3">
            <Form.Label>L型组件坐标 <span className="text-danger">*</span></Form.Label>
            <Form.Control
              type="text"
              name="lPosition"
              value={formData.lPosition}
              onChange={handleInputChange}
              placeholder="如：000"
              isInvalid={!!formErrors.lPosition}
              disabled={submitting}
              maxLength={3}
            />
            <Form.Control.Feedback type="invalid">
              {formErrors.lPosition}
            </Form.Control.Feedback>
            <Form.Text className="text-muted">
              请输入3位数字，每位范围0-2
            </Form.Text>
          </Form.Group>
        </Col>
        
        <Col md={6} lg={3}>
          <Form.Group className="mb-3">
            <Form.Label>T型组件坐标 <span className="text-danger">*</span></Form.Label>
            <Form.Control
              type="text"
              name="tPosition"
              value={formData.tPosition}
              onChange={handleInputChange}
              placeholder="如：010"
              isInvalid={!!formErrors.tPosition}
              disabled={submitting}
              maxLength={3}
            />
            <Form.Control.Feedback type="invalid">
              {formErrors.tPosition}
            </Form.Control.Feedback>
            <Form.Text className="text-muted">
              请输入3位数字，每位范围0-2
            </Form.Text>
          </Form.Group>
        </Col>
        
        <Col md={6} lg={3}>
          <Form.Group className="mb-3">
            <Form.Label>三爪型组件坐标 <span className="text-danger">*</span></Form.Label>
            <Form.Control
              type="text"
              name="threeClawPosition"
              value={formData.threeClawPosition}
              onChange={handleInputChange}
              placeholder="如：022"
              isInvalid={!!formErrors.threeClawPosition}
              disabled={submitting}
              maxLength={3}
            />
            <Form.Control.Feedback type="invalid">
              {formErrors.threeClawPosition}
            </Form.Control.Feedback>
            <Form.Text className="text-muted">
              请输入3位数字，每位范围0-2
            </Form.Text>
          </Form.Group>
        </Col>
        
        <Col md={6} lg={3}>
          <Form.Group className="mb-3">
            <Form.Label>三块型组件坐标 <span className="text-danger">*</span></Form.Label>
            <Form.Control
              type="text"
              name="threeBlockPosition"
              value={formData.threeBlockPosition}
              onChange={handleInputChange}
              placeholder="如：201"
              isInvalid={!!formErrors.threeBlockPosition}
              disabled={submitting}
              maxLength={3}
            />
            <Form.Control.Feedback type="invalid">
              {formErrors.threeBlockPosition}
            </Form.Control.Feedback>
            <Form.Text className="text-muted">
              请输入3位数字，每位范围0-2
            </Form.Text>
          </Form.Group>
        </Col>
      </Row>

      <Row>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>正面图片</Form.Label>
            <Form.Control
              type="file"
              id="frontImage"
              name="frontImage"
              onChange={handleFileChange}
              accept="image/*"
              disabled={submitting}
            />
            <Form.Text className="text-muted">
              可选：上传解法的正面图片
            </Form.Text>
          </Form.Group>
        </Col>
        
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>反面图片</Form.Label>
            <Form.Control
              type="file"
              id="backImage"
              name="backImage"
              onChange={handleFileChange}
              accept="image/*"
              disabled={submitting}
            />
            <Form.Text className="text-muted">
              可选：上传解法的反面图片
            </Form.Text>
          </Form.Group>
        </Col>
      </Row>

      <div className="d-flex justify-content-end mt-3">
        <Button 
          variant="primary" 
          type="submit" 
          disabled={submitting}
          className="px-4"
        >
          {submitting ? '提交中...' : '添加解法'}
        </Button>
      </div>
    </Form>
  );
};

export default SolutionForm; 