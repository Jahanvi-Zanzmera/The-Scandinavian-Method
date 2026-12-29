# Deployment

Bitbucket Pipelines builds `build.zip` for AWS CodeDeploy. The pipeline compares `env-keys-array.txt` with the
environment repository and stops when the keys differ, so change both together.
