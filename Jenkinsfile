pipeline {
    agent any
    
    environment {
        DOCKER_HUB_CREDENTIALS = credentials('dockerhub-credentials')
        DOCKER_HUB_USERNAME = 'your-dockerhub-username'
        USER_SERVICE_IMAGE = "${DOCKER_HUB_USERNAME}/user-service"
        ORDER_SERVICE_IMAGE = "${DOCKER_HUB_USERNAME}/order-service"
        BUILD_NUMBER_TAG = "${BUILD_NUMBER}"
    }
    
    stages {
        stage('Checkout') {
            steps {
                echo 'Checking out code from repository...'
                checkout scm
            }
        }
        
        stage('Build User Service') {
            steps {
                echo 'Building User Service...'
                dir('user-service') {
                    sh 'npm install'
                }
            }
        }
        
        stage('Test User Service') {
            steps {
                echo 'Testing User Service...'
                dir('user-service') {
                    sh 'npm test'
                }
            }
        }
        
        stage('Build Order Service') {
            steps {
                echo 'Building Order Service...'
                dir('order-service') {
                    sh 'npm install'
                }
            }
        }
        
        stage('Test Order Service') {
            steps {
                echo 'Testing Order Service...'
                dir('order-service') {
                    sh 'npm test'
                }
            }
        }
        
        stage('Build Docker Images') {
            parallel {
                stage('Build User Service Image') {
                    steps {
                        echo 'Building User Service Docker image...'
                        dir('user-service') {
                            sh """
                                docker build -t ${USER_SERVICE_IMAGE}:${BUILD_NUMBER_TAG} .
                                docker tag ${USER_SERVICE_IMAGE}:${BUILD_NUMBER_TAG} ${USER_SERVICE_IMAGE}:latest
                            """
                        }
                    }
                }
                stage('Build Order Service Image') {
                    steps {
                        echo 'Building Order Service Docker image...'
                        dir('order-service') {
                            sh """
                                docker build -t ${ORDER_SERVICE_IMAGE}:${BUILD_NUMBER_TAG} .
                                docker tag ${ORDER_SERVICE_IMAGE}:${BUILD_NUMBER_TAG} ${ORDER_SERVICE_IMAGE}:latest
                            """
                        }
                    }
                }
            }
        }
        
        stage('Push to Docker Hub') {
            steps {
                echo 'Logging in to Docker Hub...'
                sh 'echo $DOCKER_HUB_CREDENTIALS_PSW | docker login -u $DOCKER_HUB_CREDENTIALS_USR --password-stdin'
                
                echo 'Pushing User Service image...'
                sh """
                    docker push ${USER_SERVICE_IMAGE}:${BUILD_NUMBER_TAG}
                    docker push ${USER_SERVICE_IMAGE}:latest
                """
                
                echo 'Pushing Order Service image...'
                sh """
                    docker push ${ORDER_SERVICE_IMAGE}:${BUILD_NUMBER_TAG}
                    docker push ${ORDER_SERVICE_IMAGE}:latest
                """
            }
        }
        
        stage('Deploy Services') {
            steps {
                echo 'Stopping existing containers...'
                sh '''
                    docker stop user-service || true
                    docker rm user-service || true
                    docker stop order-service || true
                    docker rm order-service || true
                '''
                
                echo 'Deploying User Service...'
                sh """
                    docker run -d \
                        --name user-service \
                        -p 3001:3001 \
                        --restart unless-stopped \
                        ${USER_SERVICE_IMAGE}:latest
                """
                
                echo 'Deploying Order Service...'
                sh """
                    docker run -d \
                        --name order-service \
                        -p 3002:3002 \
                        --restart unless-stopped \
                        ${ORDER_SERVICE_IMAGE}:latest
                """
            }
        }
        
        stage('Health Check') {
            steps {
                echo 'Waiting for services to start...'
                sleep 10
                
                echo 'Checking User Service health...'
                sh 'curl -f http://localhost:3001/health || exit 1'
                
                echo 'Checking Order Service health...'
                sh 'curl -f http://localhost:3002/health || exit 1'
                
                echo 'All services are healthy!'
            }
        }
    }
    
    post {
        always {
            echo 'Logging out from Docker Hub...'
            sh 'docker logout'
        }
        success {
            echo 'Pipeline executed successfully!'
            echo 'User Service: http://localhost:3001'
            echo 'Order Service: http://localhost:3002'
        }
        failure {
            echo 'Pipeline failed!'
        }
    }
}