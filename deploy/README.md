# Deploying SpringBites to AWS

```
Visitor --HTTPS--> CloudFront --HTTP--> EC2 server (Docker: Spring Boot + React, MySQL)
```

- **CloudFront** gives a free `https://….cloudfront.net` address and caches pictures and scripts.
- **EC2** is one `t4g.small` server (2 GB). Its firewall accepts web traffic only from CloudFront, and there is no SSH port.
- **Secrets** are generated on the server at first start.

## Cost in Mumbai (ap-south-1), checked 30 December 2026

| Item                                  | Per month (USD)  |
| ------------------------------------- | ---------------- |
| t4g.small server, $0.0112 per hour    | about 8.20       |
| Public IPv4 address, $0.005 per hour  | about 3.65       |
| 20 GB disk                            | about 2          |
| CloudFront, within its free allowance | 0                |
| **Total before tax**                  | **about 14**     |

A new AWS account gets $100 of credit, which covers about six months. Someone who has had an AWS account before doesn't get it. When the free plan ends, AWS suspends the account unless it is upgraded to paid, so the site goes offline.

## Steps

1. Merge the code to `main`, or note the branch name.
2. In the AWS console choose the **Mumbai** region. Open **VPC > Managed prefix lists** and copy the ID of `com.amazonaws.global.cloudfront.origin-facing`.
3. Open **Billing > Budgets** and create a monthly budget of $15 with an email alert.
4. Open **CloudFormation > Create stack**, upload `deploy/aws.yaml`, name it `springbites`, paste the prefix list ID and create it.
5. About 15 minutes later open `WebsiteUrl` from the **Outputs** tab.
6. The admin password is in **Systems Manager > Parameter Store > /springbites/admin-password**.

## Update the site

Open **EC2 > springbites > Connect > Session Manager** and run:

```bash
cd /opt/springbites && sudo git pull && sudo docker compose up -d --build
```

Don't use "Update stack" for this: a newer Ubuntu image would replace the server and its database.

## Stop paying

Delete the `springbites` stack, then delete the `/springbites/admin-password` parameter. This removes the site and all its data.

## Limits of this setup

- The database is on the same server and has no backups. That is fine for a demo; a real shop would use Amazon RDS.
- Traffic between CloudFront and the server is not encrypted. A real shop would add its own domain and a certificate there.
