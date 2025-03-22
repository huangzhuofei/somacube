import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Alert } from 'react-bootstrap';
import SolutionForm from './components/SolutionForm';
import SolutionsList from './components/SolutionsList';
import axios from 'axios';

function App() {
  const [solutions, setSolutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');

  // 获取所有解法
  const fetchSolutions = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/solutions');
      setSolutions(response.data);
      setError(null);
    } catch (err) {
      console.error('获取解法失败:', err);
      setError('获取解法数据失败，请刷新页面重试');
    } finally {
      setLoading(false);
    }
  };

  // 组件挂载时获取解法
  useEffect(() => {
    fetchSolutions();
  }, []);

  // 添加新解法
  const handleAddSolution = async (formData) => {
    try {
      await axios.post('/api/solutions', formData);
      setSuccessMessage('解法添加成功！');
      
      // 清除成功消息
      setTimeout(() => {
        setSuccessMessage('');
      }, 5000);
      
      // 刷新解法列表
      fetchSolutions();
      return true;
    } catch (err) {
      if (err.response && err.response.status === 409) {
        setError('该解法已存在，不能重复添加');
      } else {
        setError('添加解法失败，请稍后重试');
        console.error('添加解法失败:', err);
      }
      
      // 清除错误消息
      setTimeout(() => {
        setError('');
      }, 5000);
      
      return false;
    }
  };

  return (
    <div className="app">
      <header className="app-header text-center">
        <Container>
          <h1>索马立方体解法记录</h1>
          <p>记录不同的索马立方体解法和图片</p>
        </Container>
      </header>

      <Container>
        {successMessage && (
          <Alert variant="success" dismissible onClose={() => setSuccessMessage('')}>
            {successMessage}
          </Alert>
        )}
        
        {error && (
          <Alert variant="danger" dismissible onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        <Row>
          <Col lg={12}>
            <div className="form-section">
              <h2 className="mb-4">添加新解法</h2>
              <SolutionForm onSubmit={handleAddSolution} />
            </div>
          </Col>
        </Row>

        <Row className="solutions-section">
          <Col lg={12}>
            <h2 className="mb-4">所有解法</h2>
            <SolutionsList solutions={solutions} loading={loading} />
          </Col>
        </Row>
      </Container>
    </div>
  );
}

export default App; 