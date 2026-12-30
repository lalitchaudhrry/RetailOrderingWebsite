# Deploying SpringBites to AWS

```
Visitor --HTTPS--> API Gateway --private link--> EC2 server (Docker: Spring Boot + React, MySQL)
```

- **API Gateway** gives a free `https://….execute-api.….amazonaws.com` address and limits how many requests get through.
- **EC2** is one `t4g.micro` server (1 GB; `t4g.small` with 2 GB is a choice in the template). Its firewall accepts web traffic only from API Gateway, and there is no SSH port.
- **Secrets** are generated on the server at first start.

## Cost per month in USD, from the AWS price list on 30 December 2026

| Item                                 | Mumbai (ap-south-1) | Sydney (ap-southeast-2) |
| ------------------------------------ | ------------------- | ----------------------- |
| t4g.micro server                     | 4.09                | 7.74                    |
| Public IPv4 address                  | 3.65                | 3.65                    |
| 20 GB disk                           | 1.82                | 1.92                    |
| API Gateway, $1.29 per million requests in Sydney | under 1 | under 1             |
| **Total before tax**                 | **about 10**        | **about 13**            |

A `t4g.small` server adds about $4 in Mumbai or $8 in Sydney.

An account on the AWS free plan pays from its credits. When the plan ends, AWS closes the account unless it is upgraded to paid, so the site goes offline.

Some accounts are limited to one region. If Mumbai says "explicit deny in a service control policy", use the region your account allows.

## Steps

1. Merge the code to `main`, or note the branch name.
2. In the AWS console choose your region.
3. Open **Billing > Budgets** and create a monthly budget with an email alert.
4. Open **CloudFormation > Create stack**, upload `deploy/aws.yaml`, name it `springbites`, set the branch and create it.
5. When the first build has finished (up to an hour on a `t4g.micro`) open `WebsiteUrl` from the **Outputs** tab.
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
- API Gateway to the server is plain HTTP, but it stays inside the private AWS network.
- For visitors far from the region, CloudFront in front would load pictures faster. New AWS accounts must ask AWS Support to verify them before they can use it.
